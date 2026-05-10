interface LoadingProps {
  message?: string;
}

export function Loading({ message = '处理中...' }: LoadingProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-[#35D6A6] border-t-transparent" />
      <p className="text-[#242424]/70">{message}</p>
    </div>
  );
}
