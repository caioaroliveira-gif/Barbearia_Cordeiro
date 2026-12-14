import { Link } from "react-router";

interface ButtonProps {
  text: string;
  text_color: string;
  background_color: string;
  link: string;
}

export default function Button({
  text,
  text_color,
  background_color,
  link,
}: ButtonProps) {
  const ehRotaInterna = link.startsWith("/");

  if (ehRotaInterna) {
    return (
      <Link
        to={link}
        className={`inline-block ${background_color} font-body font-medium px-6 py-3 transition-colors text-sm`}
      >
        <span className={text_color}>{text}</span>
      </Link>
    );
  }

  return (
    <a
      href={link}
      className={`inline-block ${background_color} font-body font-medium px-6 py-3 transition-colors text-sm`}
    >
      <span className={text_color}>{text}</span>
    </a>
  );
}