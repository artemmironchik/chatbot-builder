import { Variant } from "~/app/showcase/_components/section";

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "~/ui/avatars";

const avatars = [
  { fallback: "CN", name: "shadcn", src: "https://github.com/shadcn.png" },
  {
    fallback: "EN",
    name: "Ethan Niser",
    src: "https://github.com/ethanniser.png",
  },
  {
    fallback: "GR",
    name: "Guillermo Rauch",
    src: "https://github.com/rauchg.png",
  },
  {
    fallback: "LR",
    name: "Lee Robinson",
    src: "https://github.com/leerob.png",
  },
  {
    fallback: "ER",
    name: "Evil Rabbit",
    src: "https://github.com/evilrabbit.png",
  },
  {
    fallback: "TN",
    name: "Tim Neutkens",
    src: "https://github.com/timneutkens.png",
  },
  {
    fallback: "DO",
    name: "Delba de Oliveira",
    src: "https://github.com/delbaoliveira.png",
  },
  { fallback: "SD", name: "Shu Ding", src: "https://github.com/shuding.png" },
];

export function AvatarSection() {
  return (
    <>
      <Variant title="Basic">
        <div className="flex items-center gap-4">
          <Avatar>
            <AvatarImage
              alt="Luke Tracy"
              src="https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=128&h=128&dpr=2&q=80"
            />
            <AvatarFallback>LT</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>AB</AvatarFallback>
          </Avatar>
        </div>
      </Variant>
      <Variant title="Sizes">
        <div className="flex items-center gap-4">
          <Avatar size="sm">
            <AvatarImage
              alt="User"
              src="https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=96&h=96&dpr=2&q=80"
            />
            <AvatarFallback>SM</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarImage
              alt="User"
              src="https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=128&h=128&dpr=2&q=80"
            />
            <AvatarFallback>MD</AvatarFallback>
          </Avatar>
          <Avatar size="lg">
            <AvatarImage
              alt="User"
              src="https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=192&h=192&dpr=2&q=80"
            />
            <AvatarFallback>LG</AvatarFallback>
          </Avatar>
          <Avatar className="size-16">
            <AvatarImage
              alt="User"
              src="https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=192&h=192&dpr=2&q=80"
            />
            <AvatarFallback>XL</AvatarFallback>
          </Avatar>
        </div>
      </Variant>
      <Variant title="Radius">
        <div className="flex items-center gap-4">
          <Avatar className="rounded-md">
            <AvatarImage
              alt="User"
              src="https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=128&h=128&dpr=2&q=80"
            />
            <AvatarFallback>MD</AvatarFallback>
          </Avatar>
          <Avatar className="rounded-xl">
            <AvatarImage
              alt="User"
              src="https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=128&h=128&dpr=2&q=80"
            />
            <AvatarFallback>XL</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarImage
              alt="User"
              src="https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=128&h=128&dpr=2&q=80"
            />
            <AvatarFallback>FL</AvatarFallback>
          </Avatar>
        </div>
      </Variant>
      <Variant title="With Badge">
        <div className="flex items-center gap-4">
          <Avatar size="sm">
            <AvatarImage
              alt="User"
              src="https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=96&h=96&dpr=2&q=80"
            />
            <AvatarFallback>SM</AvatarFallback>
            <AvatarBadge />
          </Avatar>
          <Avatar>
            <AvatarImage
              alt="User"
              src="https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=128&h=128&dpr=2&q=80"
            />
            <AvatarFallback>MD</AvatarFallback>
            <AvatarBadge />
          </Avatar>
          <Avatar size="lg">
            <AvatarImage
              alt="User"
              src="https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=192&h=192&dpr=2&q=80"
            />
            <AvatarFallback>LG</AvatarFallback>
            <AvatarBadge />
          </Avatar>
        </div>
      </Variant>
      <Variant title="Group">
        <AvatarGroup>
          {avatars.slice(0, 4).map((avatar, index) => (
            <Avatar key={index}>
              <AvatarImage alt={avatar.name} src={avatar.src} />
              <AvatarFallback>{avatar.fallback}</AvatarFallback>
            </Avatar>
          ))}
        </AvatarGroup>
      </Variant>
      <Variant title="Group with overflow">
        <div className="flex flex-col gap-4">
          <AvatarGroup max={3}>
            {avatars.map((avatar, index) => (
              <Avatar key={index}>
                <AvatarImage alt={avatar.name} src={avatar.src} />
                <AvatarFallback>{avatar.fallback}</AvatarFallback>
              </Avatar>
            ))}
          </AvatarGroup>
          <AvatarGroup max={5}>
            {avatars.map((avatar, index) => (
              <Avatar key={index}>
                <AvatarImage alt={avatar.name} src={avatar.src} />
                <AvatarFallback>{avatar.fallback}</AvatarFallback>
              </Avatar>
            ))}
          </AvatarGroup>
        </div>
      </Variant>
      <Variant title="Group vertical">
        <AvatarGroup max={4} orientation="vertical">
          {avatars.map((avatar, index) => (
            <Avatar key={index}>
              <AvatarImage alt={avatar.name} src={avatar.src} />
              <AvatarFallback>{avatar.fallback}</AvatarFallback>
            </Avatar>
          ))}
        </AvatarGroup>
      </Variant>
    </>
  );
}
