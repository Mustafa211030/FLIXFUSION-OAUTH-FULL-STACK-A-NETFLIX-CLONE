// FlixFusion: simple wordmark logo component — custom brand identity,
// not a Netflix lookalike. Lives as its own component so the logo can be
// dropped into the Navbar, the Login page, and a future favicon-export
// pipeline without duplicating markup.
const Logo = ({ className = 'h-7' }) => (
  <span
    className={`font-extrabold tracking-tight bg-flix-gradient bg-clip-text text-transparent select-none ${className}`}
    style={{ fontSize: '1.5rem', lineHeight: 1 }}
  >
    FlixFusion
  </span>
);

export default Logo;
