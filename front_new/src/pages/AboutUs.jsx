import React from 'react';
import NavigationBar from '../components/NavigationBar';
import { MapPin, Phone, Mail, User, UtensilsCrossed, Info, Camera } from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';

const AboutUs = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50">
      <NavigationBar />
      
      <main className="flex-grow container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-8">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-bold bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 bg-clip-text text-transparent mb-4">
              Welcome to Cake Stalk
            </h1>
            <p className="text-xl sm:text-2xl text-gray-700 font-medium italic mb-2">
              "Where every slice tells a story of passion, quality, and home-baked love"
            </p>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Experience the art of homemade baking with freshly crafted cakes, desserts, and confections
            </p>
          </div>

          {/* Short Intro Section - Kitchen & Owner */}
          <Card className="border-0 shadow-lg bg-gradient-to-br from-rose-100 via-pink-100 to-purple-100 mb-6">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-xl font-serif font-bold text-gray-800 mb-3 flex items-center gap-2">
                    <UtensilsCrossed className="h-5 w-5 text-rose-600" />
                    About Our Kitchen
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    Cake Stalk is a cloud kitchen operating from Pune, specializing in home-baked cakes and desserts. 
                    We focus on quality, freshness, and delivering exceptional baked goods directly to your doorstep. 
                    Every product is crafted with care using the finest ingredients.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-serif font-bold text-gray-800 mb-3 flex items-center gap-2">
                    <User className="h-5 w-5 text-rose-600" />
                    About the Owner
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    <strong>Fahima Karim Khan</strong> is the founder and owner of Cake Stalk. With years of culinary 
                    expertise and a passion for baking, she ensures every product meets the highest standards of 
                    quality and taste. Her dedication to creating delightful treats has made Cake Stalk a trusted 
                    name in Pune's cloud kitchen scene.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Left Column - Brand Info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Introduction */}
              <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                <CardContent className="p-6">
                  <h2 className="text-2xl font-serif font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Info className="h-6 w-6 text-rose-600" />
                    About Our Cloud Kitchen
                  </h2>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    Welcome to <strong>Cake Stalk</strong>, a premium cloud kitchen specializing in home-baked cakes and desserts. 
                    We are passionate about creating delightful, handcrafted treats that bring joy to every occasion.
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    Operating as a cloud kitchen, we focus on delivering exceptional quality and freshness. 
                    Every cake is baked with care, using the finest ingredients, ensuring that each bite is a memorable experience. 
                    Whether you're celebrating a special moment or simply craving something sweet, we're here to make it extraordinary.
                  </p>
                </CardContent>
              </Card>

              {/* Our Story */}
              <Card className="border-0 shadow-lg bg-gradient-to-br from-pink-50 to-rose-50">
                <CardContent className="p-6">
                  <h2 className="text-2xl font-serif font-bold text-gray-800 mb-4">Our Story</h2>
                  <p className="text-gray-700 leading-relaxed">
                    Cake Stalk was born from a simple belief: that great food should be accessible, fresh, and made with love. 
                    As a cloud kitchen, we've streamlined our operations to focus on what matters most - creating exceptional 
                    baked goods that delight our customers. From classic favorites to innovative fusion creations, 
                    we bring a wide variety of flavors to your doorstep.
                  </p>
                </CardContent>
              </Card>

              {/* Kitchen Gallery Placeholder */}
              <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-pink-50">
                <CardContent className="p-6">
                  <h2 className="text-2xl font-serif font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Camera className="h-6 w-6 text-purple-600" />
                    Kitchen Gallery
                  </h2>
                  <div className="bg-white/50 rounded-lg p-8 border-2 border-dashed border-gray-300 text-center">
                    <Camera className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 text-lg font-medium mb-2">Photos Coming Soon!</p>
                    <p className="text-gray-500 text-sm">
                      We'll be sharing photos of our cloud kitchen facility, baking process, and team soon.
                      Stay tuned for a glimpse behind the scenes!
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Contact & Details */}
            <div className="space-y-6">
              {/* Founder Info */}
              <Card className="border-0 shadow-lg bg-gradient-to-br from-rose-100 to-pink-100">
                <CardContent className="p-6">
                  <h2 className="text-xl font-serif font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <User className="h-5 w-5 text-rose-600" />
                    Managed By
                  </h2>
                  <p className="text-lg font-semibold text-gray-800 mb-2">
                    Fahima Karim Khan
                  </p>
                  <p className="text-sm text-gray-600">
                    With years of culinary expertise and a passion for baking, 
                    Fahima ensures every product meets our high standards of quality and taste.
                  </p>
                </CardContent>
              </Card>

              {/* Contact Information */}
              <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                <CardContent className="p-6">
                  <h2 className="text-xl font-serif font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Phone className="h-5 w-5 text-rose-600" />
                    Contact Us
                  </h2>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-rose-600 mt-1 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-1">Address</p>
                        <p className="text-sm text-gray-600">
                          Near Shivaji Nagar,<br />
                          Pune, Maharashtra,<br />
                          India
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <Phone className="h-5 w-5 text-rose-600 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-1">Mobile</p>
                        <a 
                          href="tel:+919518971246" 
                          className="text-sm text-rose-600 hover:text-rose-700 hover:underline"
                        >
                          +91 9518971246
                        </a>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <Mail className="h-5 w-5 text-rose-600 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-1">Email</p>
                        <a 
                          href="mailto:fahimakarimkhan@gmail.com" 
                          className="text-sm text-rose-600 hover:text-rose-700 hover:underline break-all"
                        >
                          fahimakarimkhan@gmail.com
                        </a>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Business Type */}
              <Card className="border-0 shadow-lg bg-gradient-to-br from-emerald-50 to-teal-50">
                <CardContent className="p-6">
                  <h2 className="text-xl font-serif font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <UtensilsCrossed className="h-5 w-5 text-emerald-600" />
                    Business Type
                  </h2>
                  <p className="text-lg font-semibold text-emerald-700 mb-2">
                    Cloud Kitchen
                  </p>
                  <p className="text-sm text-gray-600">
                    We operate as a cloud kitchen, focusing on efficient delivery and maintaining 
                    the highest standards of food quality and hygiene.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AboutUs;

