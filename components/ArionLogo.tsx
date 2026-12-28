type Props = {
    className?: string;
    decorative?: boolean;
};

export default function ArionLogo({ className, decorative = false }: Props) {
    if (decorative) {
        return (
            <svg className={className} viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">
                <path d="M32 10 52 54H41L32 31 23 54H12Z" />
            </svg>
        );
    }
    return (
        <svg className={className} viewBox="0 0 64 64" fill="currentColor" role="img" aria-label="ArionVPN">
            <path d="M32 10 52 54H41L32 31 23 54H12Z" />
        </svg>
    );
}
