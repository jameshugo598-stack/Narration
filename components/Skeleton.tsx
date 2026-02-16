import React from 'react';

export const Skeleton: React.FC = () => {
    return (
        <div className="relative bg-[#050505] border border-white/5 animate-pulse overflow-hidden">
            <div className="flex flex-col md:flex-row gap-6 p-4">
                {/* Cover Skeleton */}
                <div className="w-full md:w-32 aspect-square bg-white/5 rounded-sm"></div>

                {/* Content Skeleton */}
                <div className="flex-1 space-y-4 py-2">
                    <div className="h-6 bg-white/10 rounded-sm w-3/4"></div>
                    <div className="h-4 bg-white/5 rounded-sm w-1/2"></div>

                    <div className="flex gap-2 pt-2">
                        <div className="h-8 bg-white/5 rounded-sm w-24"></div>
                        <div className="h-8 bg-white/5 rounded-sm w-24"></div>
                    </div>
                </div>

                {/* Action Skeleton */}
                <div className="flex md:flex-col justify-between items-center md:items-end gap-3 md:w-32">
                    <div className="h-6 bg-white/10 rounded-sm w-12"></div>
                    <div className="h-10 bg-white/5 rounded-sm w-full"></div>
                </div>
            </div>

            {/* Shimmer effect */}
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/5 to-transparent animate-[shimmer_2s_infinite]"></div>
        </div>
    );
};

export const SkeletonGrid: React.FC<{ count?: number }> = ({ count = 6 }) => {
    return (
        <div className="space-y-4">
            {Array.from({ length: count }).map((_, i) => (
                <Skeleton key={i} />
            ))}
        </div>
    );
};
