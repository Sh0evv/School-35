import type { ImgHTMLAttributes } from 'react'

type OptimizedImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  webpSrcSet?: string
}

export function OptimizedImage({ webpSrcSet, ...props }: OptimizedImageProps) {
  return (
    <picture>
      {webpSrcSet && <source type="image/webp" srcSet={webpSrcSet} sizes={props.sizes} />}
      <img {...props} />
    </picture>
  )
}
