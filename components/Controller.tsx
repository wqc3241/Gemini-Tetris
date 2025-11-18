import React from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, RotateCw, Play, RefreshCw } from 'lucide-react';

interface ControllerProps {
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onRotate: () => void;
  onDrop: () => void;
  onFastDropStart: () => void;
  onFastDropEnd: () => void;
}

const Button: React.FC<{
  onClick?: () => void;
  onTouchStart?: () => void;
  onTouchEnd?: () => void;
  onMouseDown?: () => void;
  onMouseUp?: () => void;
  className?: string;
  children: React.ReactNode;
  colorClass?: string;
}> = ({ onClick, onTouchStart, onTouchEnd, onMouseDown, onMouseUp, className = '', children, colorClass = 'bg-slate-800' }) => (
  <button
    className={`flex items-center justify-center rounded-full shadow-lg active:scale-95 transition-transform touch-none select-none ${colorClass} ${className}`}
    onClick={onClick}
    onTouchStart={onTouchStart}
    onTouchEnd={onTouchEnd}
    onMouseDown={onMouseDown}
    onMouseUp={onMouseUp}
    style={{ WebkitTapHighlightColor: 'transparent' }}
  >
    {children}
  </button>
);

export const Controller: React.FC<ControllerProps> = ({
  onMoveLeft,
  onMoveRight,
  onRotate,
  onDrop,
  onFastDropStart,
  onFastDropEnd
}) => {
  return (
    <div className="w-full max-w-md mx-auto px-6 pb-6 grid grid-cols-3 gap-4 mt-auto h-48">
      {/* Row 1: Rotate Center */}
      <div className="col-start-2 flex justify-center items-end">
         <Button 
            onClick={onRotate} 
            className="w-20 h-20 border-4 border-purple-500/30"
            colorClass="bg-purple-600 text-white"
         >
            <RotateCw size={32} />
         </Button>
      </div>

      {/* Row 2: Left, Down, Right */}
      <div className="col-span-3 grid grid-cols-3 gap-4 items-start">
        <div className="flex justify-center">
          <Button 
            onClick={onMoveLeft} 
            className="w-16 h-16 border-2 border-slate-600"
            colorClass="bg-slate-800 text-slate-200"
          >
            <ArrowLeft size={28} />
          </Button>
        </div>

        <div className="flex justify-center">
           <Button 
            onMouseDown={onFastDropStart}
            onMouseUp={onFastDropEnd}
            onTouchStart={onFastDropStart}
            onTouchEnd={onFastDropEnd}
            onClick={onDrop}
            className="w-16 h-16 border-2 border-slate-600"
            colorClass="bg-slate-800 text-slate-200"
          >
            <ArrowDown size={28} />
          </Button>
        </div>

        <div className="flex justify-center">
          <Button 
            onClick={onMoveRight} 
            className="w-16 h-16 border-2 border-slate-600"
            colorClass="bg-slate-800 text-slate-200"
          >
            <ArrowRight size={28} />
          </Button>
        </div>
      </div>
    </div>
  );
};
