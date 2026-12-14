const items = [
  { label: 'Work', href: '#work' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export function BottomBar() {
  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-paper/95 backdrop-blur-xs border-t border-ink pb-[env(safe-area-inset-bottom,0px)]"
    >
      <ul className="flex items-stretch justify-around h-16 m-0 p-0 list-none">
        {items.map((item) => (
          <li key={item.label} className="flex-1 flex">
            <a
              href={item.href}
              className="flex-1 flex items-center justify-center min-h-[48px] px-2 text-sm font-semibold text-ink no-underline active:bg-paper-2"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
