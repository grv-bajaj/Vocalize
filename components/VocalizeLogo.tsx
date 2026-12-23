import Image from "next/image";
import lightLogo from "../public/images/icon.png";
import darkLogo from "../public/images/icon_dark.png";

type VocalizeLogoProps = {
  width: number;
  priority?: boolean;
};

export default function VocalizeLogo({ width, priority = false }: VocalizeLogoProps) {
  return (
    <>
      <Image
        src={lightLogo}
        alt="Vocalize"
        width={width}
        height={Math.round((width * lightLogo.height) / lightLogo.width)}
        className="dark:hidden"
        priority={priority}
      />
      <Image
        src={darkLogo}
        alt="Vocalize"
        width={width}
        height={Math.round((width * darkLogo.height) / darkLogo.width)}
        className="hidden dark:block"
        priority={priority}
      />
    </>
  );
}
