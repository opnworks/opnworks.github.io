export interface AlertBannerProps {
  readonly message: string;
}

export default function AlertBanner({ message }: AlertBannerProps) {
  return (
    <p className="catalog-error" role="alert">
      {message}
    </p>
  );
}
