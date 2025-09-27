
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="w-full py-6 border-b bg-white">
      <div className="container max-w-4xl mx-auto px-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="text-primary p-1 rounded-md">
              <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 3H9V9H3V3Z" fill="currentColor" />
                <path d="M3 15H9V21H3V15Z" fill="currentColor" />
                <path d="M15 3H21V9H15V3Z" fill="currentColor" />
                <path d="M15 15H21V21H15V15Z" fill="currentColor" />
                <path d="M11 3H13V7H11V3Z" fill="currentColor" />
                <path d="M11 11H13V13H11V11Z" fill="currentColor" />
                <path d="M11 17H13V21H11V17Z" fill="currentColor" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold">
              CodeWave<span className="text-primary">QR</span>
            </h1>
          </div>
          <div className="text-sm font-medium text-muted-foreground">
            Fast, Beautiful QR Codes
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
