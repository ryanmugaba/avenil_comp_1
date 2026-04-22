import React from 'react';
import { motion } from 'motion/react';

export function Skeleton({ className, ...props }: { className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`skeleton ${className}`} {...props} />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col items-center justify-center pt-8">
        <Skeleton className="w-48 h-48 rounded-full mb-6" />
        <Skeleton className="w-32 h-4 mb-2" />
        <Skeleton className="w-40 h-8 rounded-full" />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => (
          <Skeleton key={i} className="h-48 rounded-premium" />
        ))}
      </div>
      
      <div className="space-y-4">
        <Skeleton className="h-64 rounded-[2.5rem]" />
        <Skeleton className="h-64 rounded-[2.5rem]" />
      </div>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="premium-card p-6 h-48 flex flex-col justify-between">
      <div className="flex justify-between">
        <Skeleton className="w-12 h-12 rounded-2xl" />
        <Skeleton className="w-3 h-3 rounded-full" />
      </div>
      <div className="space-y-2">
        <Skeleton className="w-20 h-3" />
        <Skeleton className="w-32 h-6" />
        <Skeleton className="w-full h-3" />
      </div>
      <div className="flex justify-between items-center">
        <Skeleton className="w-16 h-2" />
        <Skeleton className="w-8 h-8 rounded-full" />
      </div>
    </div>
  );
}
