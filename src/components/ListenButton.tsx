export function ListenButton({ color, shadow, onClick }: { color: string; shadow: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ backgroundColor: color, ['--toy-shadow' as string]: shadow }}
      className="toy-btn rounded-full text-white text-lg sm:text-xl md:text-2xl tall:text-3xl font-bold px-5 sm:px-8 tall:px-10 py-3.5 tall:py-5 whitespace-nowrap cursor-pointer"
    >
      🔊 Posłuchaj
    </button>
  )
}
