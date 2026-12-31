import { Button, Tooltip, type ButtonProps, type TooltipProps } from "@heroui/react";
import { twMerge } from "tailwind-merge";

interface Props extends Omit<ButtonProps, "startContent"> {
  tooltip?: React.ReactNode;
  tooltipProps?: TooltipProps;
}

/** 全屏播放器深色浮层中使用的圆形按钮样式（与歌词控件列一致） */
export const circleIconButtonClass = "min-w-0 rounded-full bg-foreground/20 text-foreground hover:bg-foreground/30";

const IconButton = ({ tooltip, tooltipProps, children, className, ...props }: Props) => {
  const button = (
    <Button
      isIconOnly
      radius="md"
      size="sm"
      variant="light"
      className={twMerge("hover:text-primary data-[hover=true]:bg-surface-3 text-inherit transition-colors", className)}
      {...props}
    >
      {children}
    </Button>
  );

  if (tooltip) {
    return (
      <Tooltip closeDelay={0} content={tooltip} {...tooltipProps}>
        {button}
      </Tooltip>
    );
  }

  return button;
};

export default IconButton;
