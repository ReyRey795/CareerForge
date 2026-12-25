type HeaderProps = {
  title: string
}

function Header({ title }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="header-container">
        <a
          className="brand"
          href={import.meta.env.BASE_URL}
          aria-label={`${title} home`}
        >
          <span className="brand-logo" aria-hidden="true">
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <path
                d="M5 31 L17 24 L30 14 L43 8"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M8 30 V40 M18 24 V40 M30 14 V40 M40 10 V40 M5 40 H43"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </span>

          <span className="brand-name">{title}</span>
        </a>

        <span className="header-badge">
          <span className="status-dot" />
          Career development platform
        </span>
      </div>
    </header>
  )
}

export default Header