import React from 'react';
import { View } from '../../types/app';

interface FooterProps {
  onViewChange: (view: View) => void;
}

export const Footer: React.FC<FooterProps> = ({ onViewChange }) => {
  return (
    <footer className="bg-white border-t border-gray-200 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between">
          <div className="flex items-center space-x-2 mb-4 md:mb-0">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">D</span>
            </div>
            <span className="text-xl font-bold text-gray-900">Devnovate</span>
          </div>
          
          <div className="flex items-center space-x-6 text-sm text-gray-600">
            <button 
              onClick={() => onViewChange('home')}
              className="hover:text-blue-600 transition-colors"
            >
              Home
            </button>
            <button 
              onClick={() => onViewChange('trending')}
              className="hover:text-blue-600 transition-colors"
            >
              Trending
            </button>
            <button 
              onClick={() => onViewChange('search')}
              className="hover:text-blue-600 transition-colors"
            >
              Search
            </button>
          </div>
          
          <div className="text-sm text-gray-500 mt-4 md:mt-0">
            © 2024 Devnovate. Built with React & Supabase.
          </div>
        </div>
      </div>
    </footer>
  );
};