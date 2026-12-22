interface MosaicMarkProps {
  complete?: number
  size?: 'small' | 'large'
  label?: string
}

const cells = Array.from({ length: 9 }, (_, index) => index)

export function MosaicMark({ complete = 9, size = 'small', label }: MosaicMarkProps) {
  return (
    <span
      className={`mosaic-mark mosaic-mark--${size}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {cells.map((cell) => (
        <span
          className={cell < complete ? 'mosaic-mark__cell mosaic-mark__cell--on' : 'mosaic-mark__cell'}
          key={cell}
        />
      ))}
    </span>
  )
}
