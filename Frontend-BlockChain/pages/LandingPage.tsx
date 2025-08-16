

import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Lock, Users, FileText, Brain, Blockchain } from 'lucide-react';

const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
          <div className="text-center">
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
              <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                MediChain
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto">
              Revolutionizing prescription security with blockchain technology and AI-powered verification
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/auth"
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg"
              >
                Get Started
              </Link>
              <Link
                to="/auth"
                className="border-2 border-blue-400 text-blue-400 hover:bg-blue-400 hover:text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-200 transform hover:scale-105"
              >
                Learn More
              </Link>
            </div>
            </div>
        </div>
    </div>

      {/* Features Section */}
      <div className="py-20 bg-black/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              Why Choose MediChain?
            </h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Our platform combines cutting-edge technology with healthcare expertise to ensure prescription security and authenticity.
                    </p>
                </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Shield className="w-12 h-12" />}
              title="Blockchain Security"
              description="Immutable prescription records stored on the blockchain ensure data integrity and prevent tampering."
            />
            <FeatureCard
              icon={<Brain className="w-12 h-12" />}
              title="AI Verification"
              description="Advanced AI algorithms automatically verify prescription authenticity and detect potential fraud."
            />
            <FeatureCard
              icon={<Lock className="w-12 h-12" />}
              title="End-to-End Encryption"
              description="Military-grade encryption protects sensitive patient data throughout the entire process."
            />
            <FeatureCard
              icon={<Users className="w-12 h-12" />}
              title="Multi-Role Access"
              description="Secure access control for doctors, pharmacists, and administrators with role-based permissions."
            />
            <FeatureCard
              icon={<FileText className="w-12 h-12" />}
              title="Digital Prescriptions"
              description="Generate and manage digital prescriptions with built-in validation and compliance checks."
            />
            <FeatureCard
              icon={<Blockchain className="w-12 h-12" />}
              title="Smart Contracts"
              description="Automated verification and compliance enforcement through blockchain smart contracts."
            />
                                </div>
                        </div>
                    </div>

      {/* CTA Section */}
      <div className="py-20">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Secure Your Prescriptions?
          </h2>
          <p className="text-xl text-gray-300 mb-8">
            Join thousands of healthcare professionals who trust MediChain for prescription security and verification.
          </p>
          <Link
            to="/auth"
            className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white px-10 py-4 rounded-lg font-semibold text-xl transition-all duration-200 transform hover:scale-105 shadow-xl"
          >
            Start Free Trial
          </Link>
                    </div>
                </div>
            </div>
  );
};

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ icon, title, description }) => {
    return (
    <div className="bg-white/10 backdrop-blur-sm rounded-xl p-8 border border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:scale-105">
      <div className="text-blue-400 mb-4 flex justify-center">
        {icon}
                </div>
      <h3 className="text-xl font-semibold text-white mb-3">{title}</h3>
      <p className="text-gray-300">{description}</p>
        </div>
    );
};

export default LandingPage;