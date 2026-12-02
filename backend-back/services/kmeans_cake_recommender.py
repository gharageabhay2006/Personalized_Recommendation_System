# kmeans_cake_recommender.py
"""
K-Means Cake Shop Recommender (single-file)
- FakeDB: simulated database (users + cakes)
- KMeans clustering for users (and optionally products)
- Hybrid recommendation: cluster-average preferences + cosine similarity
- Usage: python kmeans_cake_recommender.py
"""

import random
import json
import math
from typing import List, Dict, Tuple
import numpy as np
from sklearn.cluster import KMeans
from sklearn.metrics.pairwise import cosine_similarity

# ---------------------------
# Configuration
# ---------------------------
RANDOM_SEED = 42
NUM_USERS = 120        # number of synthetic users to generate
NUM_CAKES = 40         # number of synthetic cake products
USER_FEATURES = ["chocolate", "fruit", "cream", "dry", "theme", "nutty", "sponge", "filling"]
NUM_USER_CLUSTERS = 6  # K for user KMeans
NUM_PRODUCT_CLUSTERS = 5  # optional product clusters

TOP_K_RECOMMEND = 5    # number of recommendations to return

random.seed(RANDOM_SEED)
np.random.seed(RANDOM_SEED)


# ---------------------------
# Utility functions
# ---------------------------
def normalize_vector(v: np.ndarray) -> np.ndarray:
    """L2-normalize a vector. Returns zeros if vector norm is zero."""
    v = np.asarray(v, dtype=float)
    norm = np.linalg.norm(v)
    if norm == 0:
        return v
    return v / norm


def cosine_sim(a: np.ndarray, b: np.ndarray) -> float:
    """Return cosine similarity between 1-D vectors a and b."""
    a_n = normalize_vector(a)
    b_n = normalize_vector(b)
    return float(np.dot(a_n, b_n))


# ---------------------------
# Fake DB layer (in-file)
# ---------------------------
class FakeDB:
    """
    Simulated in-memory DB for users and cake products.
    Provides methods to get users, products, and simple CRUD-like access.
    """

    def __init__(self, num_users: int = NUM_USERS, num_cakes: int = NUM_CAKES):
        self.users = []     # list of dicts: {user_id, name, preferences: {feature: score}}
        self.cakes = []     # list of dicts: {cake_id, name, features: {feature: score}, price}
        self._next_user_id = 1
        self._next_cake_id = 1
        self._generate_fake_features(num_users, num_cakes)

    def _generate_fake_features(self, num_users: int, num_cakes: int) -> None:
        """Create synthetic users and cakes with random but structured preferences/features."""
        # Define prototypical taste archetypes for cakes (helps creating realistic clusters)
        archetypes = [
            {"chocolate": 5, "fruit": 1, "cream": 3, "dry": 1, "theme": 2, "nutty": 1, "sponge": 4, "filling": 3},
            {"chocolate": 1, "fruit": 5, "cream": 3, "dry": 2, "theme": 1, "nutty": 2, "sponge": 3, "filling": 1},
            {"chocolate": 3, "fruit": 2, "cream": 5, "dry": 1, "theme": 3, "nutty": 3, "sponge": 2, "filling": 4},
            {"chocolate": 2, "fruit": 1, "cream": 2, "dry": 5, "theme": 1, "nutty": 4, "sponge": 1, "filling": 1},
            {"chocolate": 4, "fruit": 2, "cream": 2, "dry": 1, "theme": 5, "nutty": 1, "sponge": 4, "filling": 2},
        ]

        # Create cake products by perturbing these archetypes and mixing them
        cake_names = [
            "Chocolate Truffle", "Red Velvet Dream", "Fruit Fiesta", "Vanilla Classic",
            "Black Forest", "Tropical Mango", "Nutella Heaven", "Lemon Zest",
            "Butterscotch Bliss", "Almond Crunch", "Strawberry Delight", "Coffee Caramel",
            "Blueberry Burst", "Pistachio Royale", "Cookie Crumble", "Matcha Green",
            "Carrot Surprise", "Raspberry Ripple", "Coconut Cloud", "Cheesecake Slice",
            "Oreo Overload", "S'mores Special", "Banana Caramel", "Peanut Butter Cup",
            "Hazelnut Silk", "Berry Pavlova", "Chocolate Mousse", "Pineapple Upside",
            "Honey Almond", "Mocha Marble", "Cherry Jubilee", "Orange Blossom",
            "Mint Chocolate", "Classic Sponge", "Ganache Gateau", "Cream Cheese Cake",
            "Pecan Pie-Style", "Thinlayer Delight", "Festive Theme Cake", "Signature Gourmet"
        ]

        # Make sure we have enough names (repeat if needed)
        if num_cakes > len(cake_names):
            cake_names = cake_names * ((num_cakes // len(cake_names)) + 1)

        for i in range(num_cakes):
            # choose one or two archetypes to blend
            a = random.choice(archetypes)
            b = random.choice(archetypes)
            blend = {}
            for f in USER_FEATURES:
                base = int(round((a[f] + b[f]) / 2.0))
                # add some noise
                noise = random.choice([-1, 0, 1])
                val = min(max(base + noise, 0), 5)
                blend[f] = val
            cake = {
                "cake_id": self._next_cake_id,
                "name": cake_names[i],
                "features": blend,
                "price": round(random.uniform(300, 2000), 2)  # price in currency units
            }
            self.cakes.append(cake)
            self._next_cake_id += 1

        # Create users: sample from archetypes + random preferences and some purchase history
        for i in range(num_users):
            chosen = random.choice(archetypes)
            prefs = {}
            for f in USER_FEATURES:
                # base with some noise and randomness
                base = chosen[f] + random.choice([-1, 0, 1])
                # occasional contrarian preference
                if random.random() < 0.05:
                    base = random.randint(0, 5)
                prefs[f] = min(max(int(round(base)), 0), 5)
            purchase_history = self._generate_user_purchase_history(prefs)
            user = {
                "user_id": self._next_user_id,
                "name": f"User_{self._next_user_id}",
                "preferences": prefs,
                "purchase_history": purchase_history  # list of cake_ids they bought
            }
            self.users.append(user)
            self._next_user_id += 1

    def _generate_user_purchase_history(self, prefs: Dict[str, int]) -> List[int]:
        """Generate a small purchase history biased towards cakes that match preferences."""
        # score all cakes by dot-product with prefs and sample top few
        cake_scores = []
        pref_vec = np.array([prefs[f] for f in USER_FEATURES], dtype=float)
        for cake in self.cakes:
            features_vec = np.array([cake["features"][f] for f in USER_FEATURES], dtype=float)
            score = float(np.dot(pref_vec, features_vec))
            cake_scores.append((cake["cake_id"], score))
        # sort descending
        cake_scores.sort(key=lambda x: x[1], reverse=True)
        # pick 1-4 purchases from top 20% with some variability
        top_n = max(1, int(0.2 * len(cake_scores)))
        top_choices = [cid for cid, _ in cake_scores[:top_n]]
        num_purchases = random.randint(1, min(4, len(top_choices)))
        purchases = random.sample(top_choices, num_purchases)
        return purchases

    # Public methods
    def get_all_users(self) -> List[Dict]:
        return self.users

    def get_all_cakes(self) -> List[Dict]:
        return self.cakes

    def get_user_by_id(self, user_id: int) -> Dict:
        return next((u for u in self.users if u["user_id"] == user_id), None)

    def get_cake_by_id(self, cake_id: int) -> Dict:
        return next((c for c in self.cakes if c["cake_id"] == cake_id), None)


# ---------------------------
# Recommender system class
# ---------------------------
class KMeansCakeRecommender:
    def __init__(self, db: FakeDB, user_k: int = NUM_USER_CLUSTERS, prod_k: int = None):
        self.db = db
        self.user_k = user_k
        self.prod_k = prod_k
        self.user_feature_names = USER_FEATURES
        self.user_matrix = None  # users x features
        self.user_id_index = []  # mapping row -> user_id
        self.kmeans_users = None
        self.user_cluster_labels = None
        self.cluster_centers = None
        self.cake_matrix = None  # cakes x features
        self.cake_id_index = []
        self.kmeans_products = None
        self.product_cluster_labels = None

        self._prepare_data()

    def _prepare_data(self):
        """Extract feature matrices from the DB for users and cakes."""
        users = self.db.get_all_users()
        cakes = self.db.get_all_cakes()

        # Users matrix
        self.user_id_index = [u["user_id"] for u in users]
        user_list = []
        for u in users:
            vec = [u["preferences"].get(f, 0) for f in self.user_feature_names]
            user_list.append(vec)
        self.user_matrix = np.array(user_list, dtype=float)

        # Cakes matrix
        self.cake_id_index = [c["cake_id"] for c in cakes]
        cake_list = []
        for c in cakes:
            vec = [c["features"].get(f, 0) for f in self.user_feature_names]
            cake_list.append(vec)
        self.cake_matrix = np.array(cake_list, dtype=float)

    def fit_user_kmeans(self):
        """Fit KMeans on users and compute cluster centers and labels."""
        if self.user_matrix.shape[0] < self.user_k:
            raise ValueError("Number of users is less than number of clusters requested.")

        self.kmeans_users = KMeans(n_clusters=self.user_k, random_state=RANDOM_SEED)
        self.kmeans_users.fit(self.user_matrix)
        self.user_cluster_labels = self.kmeans_users.labels_
        self.cluster_centers = self.kmeans_users.cluster_centers_
        print(f"[INFO] Trained user KMeans: {self.user_k} clusters")

    def fit_product_kmeans(self):
        """Optionally cluster products (cakes) for product-based grouping."""
        if self.prod_k is None:
            return
        if self.cake_matrix.shape[0] < self.prod_k:
            raise ValueError("Number of products is less than number of product clusters requested.")
        self.kmeans_products = KMeans(n_clusters=self.prod_k, random_state=RANDOM_SEED)
        self.kmeans_products.fit(self.cake_matrix)
        self.product_cluster_labels = self.kmeans_products.labels_
        print(f"[INFO] Trained product KMeans: {self.prod_k} clusters")

    def get_user_cluster(self, user_id: int) -> int:
        """Return cluster label for a user id."""
        try:
            idx = self.user_id_index.index(user_id)
        except ValueError:
            raise ValueError(f"user_id {user_id} not found")
        return int(self.user_cluster_labels[idx])

    def recommend_for_user(self, user_id: int, top_k: int = TOP_K_RECOMMEND) -> List[Tuple[int, float]]:
        """
        Recommend top_k cakes for the given user_id.
        Strategy:
          - find user's cluster
          - compute cluster-average preference vector
          - score all cakes by cosine similarity with cluster average
          - return top_k ranked cake_id, score pairs
        """
        if self.user_cluster_labels is None:
            raise RuntimeError("User KMeans not trained. Call fit_user_kmeans() first.")

        # locate user row index
        try:
            user_idx = self.user_id_index.index(user_id)
        except ValueError:
            raise ValueError(f"user_id {user_id} not found in DB")

        user_cluster = int(self.user_cluster_labels[user_idx])

        # find all users in this cluster
        members_idx = [i for i, lbl in enumerate(self.user_cluster_labels) if lbl == user_cluster]
        if not members_idx:
            # edge-case: no members
            cluster_avg = self.user_matrix[user_idx]
        else:
            cluster_avg = np.mean(self.user_matrix[members_idx, :], axis=0)

        # Score all cakes
        scores = []
        for i, cake_id in enumerate(self.cake_id_index):
            cake_vec = self.cake_matrix[i]
            # Use cosine similarity between cluster average and cake features
            score = cosine_sim(cluster_avg, cake_vec)
            scores.append((cake_id, float(score)))

        # sort descending by score
        scores.sort(key=lambda x: x[1], reverse=True)

        # Filter out already purchased items with small chance? (Optional)
        # We'll exclude items the user has already purchased from recommendations
        user = self.db.get_user_by_id(user_id)
        purchased = set(user.get("purchase_history", []))

        filtered = [(cid, sc) for cid, sc in scores if cid not in purchased]

        # return top_k (if not enough new items, return including purchased)
        if len(filtered) >= top_k:
            return filtered[:top_k]
        else:
            # fall back to include purchased items if necessary
            return scores[:top_k]

    def explain_recommendation(self, user_id: int, cake_id: int) -> Dict:
        """
        Provide a small explanation for recommending a cake to a user:
        - cluster match
        - overlap of top features
        """
        user = self.db.get_user_by_id(user_id)
        cake = self.db.get_cake_by_id(cake_id)
        if not user or not cake:
            return {}

        # Top features of cluster average
        user_idx = self.user_id_index.index(user_id)
        cluster = int(self.user_cluster_labels[user_idx])
        members_idx = [i for i, lbl in enumerate(self.user_cluster_labels) if lbl == cluster]
        cluster_avg = np.mean(self.user_matrix[members_idx, :], axis=0)

        # compute per-feature contribution (product of cluster_avg and cake features)
        contributions = {}
        for i, f in enumerate(self.user_feature_names):
            contributions[f] = float(cluster_avg[i] * cake["features"].get(f, 0))

        # sort features by contribution
        sorted_features = sorted(contributions.items(), key=lambda x: x[1], reverse=True)

        explanation = {
            "user_cluster": cluster,
            "top_cluster_features": sorted_features[:5],
            "cake_features": cake["features"],
            "score": cosine_sim(cluster_avg, np.array([cake["features"][f] for f in self.user_feature_names]))
        }
        return explanation


# ---------------------------
# Demo / CLI-like usage
# ---------------------------
def demo_run():
    print("Starting demo for K-Means Cake Recommender...\n")
    db = FakeDB(num_users=NUM_USERS, num_cakes=NUM_CAKES)
    recommender = KMeansCakeRecommender(db, user_k=NUM_USER_CLUSTERS, prod_k=NUM_PRODUCT_CLUSTERS)

    # Fit models
    recommender.fit_user_kmeans()
    try:
        recommender.fit_product_kmeans()
    except Exception as e:
        print("[WARN] product clustering skipped:", e)

    # Print cluster counts
    labels = recommender.user_cluster_labels
    unique, counts = np.unique(labels, return_counts=True)
    print("\nUser cluster distribution:")
    for u, c in zip(unique, counts):
        print(f"  Cluster {u}: {c} users")

    # Show some sample users and their clusters
    print("\nSample users and their clusters + purchase history:")
    for sample_user in db.get_all_users()[:8]:
        uid = sample_user["user_id"]
        cluster = recommender.get_user_cluster(uid)
        print(f"  {sample_user['name']} (id={uid}) -> cluster {cluster}, purchases={sample_user['purchase_history']}")

    # Recommend for a few example users
    print("\nGenerating recommendations for sample users:\n")
    sample_ids = [1, 5, 12, 30, 60]  # pick some user ids (some may be out of range if NUM_USERS small)
    for uid in sample_ids:
        if db.get_user_by_id(uid) is None:
            continue
        recs = recommender.recommend_for_user(uid, top_k=TOP_K_RECOMMEND)
        print(f"Recommendations for user_id {uid}:")
        for cake_id, score in recs:
            cake = db.get_cake_by_id(cake_id)
            print(f"   - {cake['name']} (id={cake_id}) score={score:.4f} price={cake['price']}")
        # show explanation for top recommendation
        if recs:
            explanation = recommender.explain_recommendation(uid, recs[0][0])
            print("   Explanation (top features):", explanation["top_cluster_features"])
        print()

    # Example: Recommend for a new user-provided preference vector
    print("Example: recommend for a new ad-hoc user preference (not in DB):")
    new_user_prefs = {"chocolate": 5, "fruit": 1, "cream": 5, "dry": 0, "theme": 2, "nutty": 2, "sponge": 4, "filling": 4}
    # we can assign this new user to closest cluster center
    new_vec = np.array([new_user_prefs[f] for f in USER_FEATURES], dtype=float)
    # find nearest user cluster center
    centers = recommender.cluster_centers
    sims = [cosine_sim(new_vec, c) for c in centers]
    best_cluster = int(np.argmax(sims))
    print(f"  New user best-matching cluster: {best_cluster} (similarity {max(sims):.4f})")
    # use cluster average for scoring
    cluster_members_idx = [i for i, lbl in enumerate(recommender.user_cluster_labels) if lbl == best_cluster]
    if cluster_members_idx:
        cluster_avg = np.mean(recommender.user_matrix[cluster_members_idx, :], axis=0)
    else:
        cluster_avg = new_vec
    cake_scores = []
    for i, cake in enumerate(db.get_all_cakes()):
        score = cosine_sim(cluster_avg, np.array([cake["features"][f] for f in USER_FEATURES], dtype=float))
        cake_scores.append((cake["cake_id"], score, cake["name"]))
    cake_scores.sort(key=lambda x: x[1], reverse=True)
    print("  Top picks for ad-hoc user:")
    for cid, sc, name in cake_scores[:5]:
        print(f"    - {name} (id={cid}) score={sc:.4f}")

    print("\nDemo complete.")


if __name__ == "__main__":
    demo_run()
