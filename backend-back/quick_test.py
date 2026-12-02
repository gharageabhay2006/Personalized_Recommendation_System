import requests
import json

url = "http://localhost:5000/api/user/recommend/suggest"
params = {
    "user_id": "690a0e2c72a78ccd22c60e28",
    "limit": 5,
    "type": "personalized"
}

response = requests.get(url, params=params)
data = response.json()

print(json.dumps(data, indent=2))
