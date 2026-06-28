import React from 'react';

interface AICoachVisualizerProps {
  comment: string;
  vibe: string;
  isOnline: boolean;
  isLoading: boolean;
  isLoadingKey?: boolean;
}

export const AICoachVisualizer: React.FC<AICoachVisualizerProps> = ({ 
  comment, 
  vibe, 
  isLoading 
}) => {
  return (
    <div className="col-span-4 md:col-span-12 vibe-check-card rounded-2xl p-md flex flex-col justify-center min-h-[160px]">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center relative">
            <span className="material-symbols-outlined text-secondary text-sm" style={{fontVariationSettings: "'FILL' 1"}}>psychology</span>
            {isLoading && (
              <span className="absolute -bottom-1 -right-1 w-3 h-3 bg-primary rounded-full animate-ping"></span>
            )}
          </div>
          <h2 className="font-label-sm text-label-sm uppercase tracking-widest text-secondary">{vibe}</h2>
        </div>
        {isLoading && (
           <div className="flex gap-1 items-center">
             <div className="w-1.5 h-1.5 bg-secondary rounded-full animate-bounce"></div>
             <div className="w-1.5 h-1.5 bg-secondary rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
             <div className="w-1.5 h-1.5 bg-secondary rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
           </div>
        )}
      </div>
      <p className="font-body-lg text-body-lg text-white">"{comment}"</p>
    </div>
  );
};
