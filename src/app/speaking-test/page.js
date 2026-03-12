'use client';

import React from 'react';
import HuggingFaceSpeakingTest from '@/components/HuggingFaceSpeakingTest';

export default function SpeakingTestPage() {
  console.log('🎯 SpeakingTestPage component loaded');
  
  return (
    <div className="min-h-screen bg-gray-50">
      <HuggingFaceSpeakingTest />
    </div>
  );
}