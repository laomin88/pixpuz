interface StartScreenProps {
  onSelectFromGallery: () => void;
  onTakePhoto: () => void;
}

export function StartScreen({ onSelectFromGallery, onTakePhoto }: StartScreenProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <h1 className="mb-2 text-3xl font-bold text-[#242424]">PixPuz</h1>
      <p className="mb-6 text-lg text-[#242424]/70">把你的照片变成拼图游戏</p>

      <div className="w-full max-w-sm space-y-4">
        {/* 游戏玩法说明 */}
        <div className="rounded-xl bg-white/50 p-4 text-sm text-[#242424]/70">
          <h3 className="mb-2 font-semibold text-[#35D6A6]">🎮 怎么玩</h3>
          <ol className="space-y-1.5 list-decimal list-inside">
            <li>选择一张照片或拍照</li>
            <li>照片会被裁剪成正方形</li>
            <li>拼块会被打乱，点击交换位置</li>
            <li>把所有拼块还原完成！</li>
          </ol>
        </div>

        {/* 拼图网格预览 */}
        <div className="aspect-square w-full rounded-2xl border-2 border-dashed border-[#35D6A6]/30 bg-[#35D6A6]/5 p-4">
          <div className="flex h-full items-center justify-center">
            <div className="grid grid-cols-4 gap-1">
              {Array.from({ length: 16 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-square rounded-sm bg-white/60 shadow-sm"
                />
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={onSelectFromGallery}
          className="w-full rounded-xl bg-[#35D6A6] px-6 py-3 text-lg font-semibold text-white shadow-lg transition active:scale-95 disabled:opacity-50"
        >
          📷 从相册选择
        </button>

        <button
          onClick={onTakePhoto}
          className="w-full rounded-xl border-2 border-[#35D6A6] px-6 py-3 text-lg font-semibold text-[#35D6A6] transition active:scale-95 disabled:opacity-50"
        >
          📸 拍照
        </button>

        <p className="mt-4 text-center text-sm text-[#242424]/50">
          照片只在本机处理，不会上传。
        </p>

        <a
          href="/privacy-policy.html"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 block text-center text-sm text-[#242424]/40 hover:text-[#35D6A6]"
        >
          隐私政策
        </a>
      </div>
    </div>
  );
}

export default StartScreen;
