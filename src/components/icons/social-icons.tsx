type SocialIconProps = {
  className?: string;
};

export function WhatsAppIcon({ className }: SocialIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      className={className}
      aria-hidden="true"
    >
      <path d="M19.2 4.8A9.8 9.8 0 0 0 3.8 16.7l-1.3 4.8 4.9-1.3A9.8 9.8 0 1 0 19.2 4.8Z" />
      <path d="M8.3 7.8c.2-.4.4-.4.7-.4h.4c.2 0 .4.1.5.4l.8 1.8c.1.2 0 .4-.1.6l-.6.7c-.2.2-.2.4 0 .7.2.4.8 1.3 1.7 2 .8.7 1.5 1 1.8 1.1.3.1.5.1.7-.2l.7-.9c.2-.2.4-.2.6-.1l1.7.8c.2.1.4.2.4.4 0 .4-.2 1.4-.8 1.9-.5.5-1.1.7-1.8.6-.6-.1-1.6-.4-2.8-1-1.6-.8-3.1-2.2-4-3.5-.7-1.1-1.1-2.1-1.2-2.7-.1-.7.1-1.3.5-1.8Z" />
    </svg>
  );
}

export function FacebookIcon({ className }: SocialIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="12" fill="currentColor" />
      <path
        d="M13.4 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.3 1.4-1.3h1.8V3.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.1v2.1H7.2V13h2.7v8h3.5Z"
        fill="white"
      />
    </svg>
  );
}
