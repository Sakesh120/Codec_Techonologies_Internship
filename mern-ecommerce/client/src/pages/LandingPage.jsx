import { Link } from "react-router-dom";
import {
  ArrowRight,
  ShoppingBag,
  Truck,
  ShieldCheck,
  Headphones,
} from "lucide-react";

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 md:px-16 py-5 border-b">
        <h1 className="text-2xl font-bold tracking-tight">
          Shop<span className="text-blue-600">Ease.</span>
        </h1>

        <div className="hidden md:flex gap-8 text-sm font-medium text-gray-600">
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <a href="#features">Why Us</a>
        </div>

        <Link
          to="/shop"
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 transition"
        >
          Shop Now <ShoppingBag size={17} />
        </Link>
      </nav>

      {/* Hero Section */}
      <section className="px-6 md:px-16 py-16 md:py-24 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <p className="text-blue-600 font-semibold text-sm mb-4">
            YOUR EVERYDAY SHOPPING DESTINATION
          </p>

          <h2 className="text-4xl md:text-6xl font-bold leading-tight">
            Everything You Need,
            <span className="text-blue-600"> Just a Click Away.</span>
          </h2>

          <p className="text-gray-500 mt-6 leading-relaxed max-w-lg">
            Discover quality products at great prices. Enjoy a simple,
            convenient and reliable online shopping experience.
          </p>

          <div className="flex gap-4 mt-8 flex-wrap">
            <Link
              to="/shop"
              className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
            >
              Explore Products <ArrowRight size={18} />
            </Link>

            <Link
              to="/shop"
              className="border border-gray-300 px-6 py-3 rounded-lg hover:bg-gray-50 transition"
            >
              View Collection
            </Link>
          </div>
        </div>

        <div className="bg-gray-100 rounded-2xl min-h-80 flex items-center justify-center p-8">
          <ShoppingBag size={120} strokeWidth={1} className="text-blue-600" />
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-gray-50 px-6 md:px-16 py-16">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold">Why Shop With Us?</h3>
          <p className="text-gray-500 mt-3">
            Shopping made simple and convenient.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: ShoppingBag,
              title: "Quality Products",
              description: "Explore products selected for everyday needs.",
            },
            {
              icon: Truck,
              title: "Easy Shopping",
              description: "Browse and order products with ease.",
            },
            {
              icon: ShieldCheck,
              title: "Secure Checkout",
              description: "A simple and protected checkout experience.",
            },
            {
              icon: Headphones,
              title: "Customer Support",
              description: "Get assistance whenever you need it.",
            },
          ].map((feature, index) => {
            const Icon = feature.icon;

            return (
              <div
                key={index}
                className="bg-white p-6 rounded-xl border border-gray-100"
              >
                <Icon size={30} className="text-blue-600 mb-5" />

                <h4 className="font-semibold text-lg">{feature.title}</h4>

                <p className="text-gray-500 text-sm mt-2 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 md:px-16 py-16 text-center">
        <h3 className="text-3xl md:text-4xl font-bold">
          Ready to Start Shopping?
        </h3>

        <p className="text-gray-500 mt-4">
          Find your next favourite product today.
        </p>

        <Link
          to="/shop"
          className="inline-flex items-center gap-2 mt-7 bg-blue-600 text-white px-7 py-3 rounded-lg hover:bg-blue-700 transition"
        >
          Start Shopping <ArrowRight size={18} />
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t px-6 md:px-16 py-7 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} ShopEase. All rights reserved.
      </footer>
    </div>
  );
};

export default LandingPage;
