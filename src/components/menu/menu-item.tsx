import React, { useMemo } from "react";
import { useLocation, useParams } from "react-router";

import { Avatar, Button, Link as HeroLink, Tooltip } from "@heroui/react";
import clx from "classnames";
import { twMerge } from "tailwind-merge";

export interface MenuItemProps {
  /** 菜单项标签 */
  title: string;
  /** 菜单项链接 */
  href?: string;
  /** 唯一标识，用于排序等场景 */
  id?: number | string;
  /** 菜单项图标 */
  icon?: React.ComponentType<{ size?: number | string; className?: string }>;
  /** 封面 */
  cover?: string;
  /** 激活状态图标 */
  activeIcon?: React.ComponentType<{ size?: number | string; className?: string }>;
  className?: string;
  onPress?: VoidFunction;
  collapsed?: boolean;
  /** 用于 dnd-kit 等场景，把拖拽监听器绑定到可交互元素上 */
  dndProps?: ({ className?: string } & Record<string, unknown>) | undefined;
  [key: string]: unknown;
}

const MenuItem: React.FC<MenuItemProps> = ({
  title,
  href,
  cover,
  icon: Icon,
  activeIcon: ActiveIcon,
  className,
  onPress,
  collapsed,
  dndProps,
}) => {
  const location = useLocation();
  const { id } = useParams();

  const isActive = useMemo(() => {
    return location.pathname === href || (id && href?.split("?")[0].includes(id));
  }, [location.pathname, href, id]);

  const iconContent = useMemo(() => {
    const icon =
      isActive && ActiveIcon ? (
        <ActiveIcon size={18} className="text-primary" />
      ) : Icon ? (
        <Icon size={18} className={isActive ? "text-primary" : undefined} />
      ) : undefined;

    if (!collapsed && icon) {
      return icon;
    }

    return (
      <Avatar
        name={title}
        src={cover ? `${cover}@672w_378h_1c.avif` : undefined}
        showFallback
        radius="md"
        fallback={icon}
        alt={title}
        className="h-9 w-9 flex-none"
      />
    );
  }, [cover, isActive, Icon, ActiveIcon, title, collapsed]);

  const { className: dndClassName, ...dndRest } = (dndProps ?? {}) as {
    className?: string;
  } & Record<string, unknown>;

  if (collapsed) {
    return (
      <Tooltip closeDelay={0} content={title} placement="right" offset={-3}>
        <Button
          as={href ? HeroLink : "button"}
          href={href}
          fullWidth
          variant="light"
          color="default"
          onPress={onPress}
          className={clx(
            "hover:bg-surface-2 relative h-auto w-full min-w-0 justify-center rounded-lg px-0 py-1.5 transition-colors",
            className,
            dndClassName,
            {
              "bg-primary/12! text-primary!": isActive,
            },
          )}
          {...(dndRest as any)}
        >
          {iconContent}
        </Button>
      </Tooltip>
    );
  }

  return (
    <Button
      as={href ? HeroLink : "button"}
      href={href}
      fullWidth
      disableRipple
      variant="light"
      color="default"
      onPress={onPress}
      startContent={iconContent}
      className={twMerge(
        "text-ink-2 hover:bg-surface-2 data-[hover=true]:bg-surface-2! data-[hover=true]:text-ink-1! relative h-9 min-h-9 justify-start gap-2 rounded-lg px-2.5 text-sm font-normal transition-colors",
        isActive && "bg-primary/12 text-ink-1 data-[hover=true]:bg-primary/18!",
        className,
        dndClassName,
      )}
      {...(dndRest as any)}
    >
      {isActive && (
        <span className="bg-primary pointer-events-none absolute top-1/2 left-0 h-4 w-[3px] -translate-y-1/2 rounded-full" />
      )}
      <span className="pointer-events-none truncate">{title}</span>
    </Button>
  );
};

export default MenuItem;
