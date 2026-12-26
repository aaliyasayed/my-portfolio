import { ReactNode, AnchorHTMLAttributes, HTMLAttributes } from 'react';
import classNames from 'classnames';
import styles from './card.module.scss';

type CardVariant = 'solid' | 'gradient';
type CardPadding = 'none' | 'sm' | 'md' | 'lg';
type CardRadius = 'md' | 'lg';

interface CardBaseProps {
  children: ReactNode;
  variant?: CardVariant;
  padding?: CardPadding;
  radius?: CardRadius;
  hoverable?: boolean;
  className?: string;
}

type CardAsDiv = CardBaseProps &
  Omit<HTMLAttributes<HTMLDivElement>, 'className'> & {
    as?: 'div';
    href?: never;
  };

type CardAsArticle = CardBaseProps &
  Omit<HTMLAttributes<HTMLElement>, 'className'> & {
    as?: 'article';
    href?: never;
  };

type CardAsSection = CardBaseProps &
  Omit<HTMLAttributes<HTMLElement>, 'className'> & {
    as?: 'section';
    href?: never;
  };

type CardAsAnchor = CardBaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className'> & {
    as: 'a';
    href: string;
  };

export type CardProps = CardAsDiv | CardAsArticle | CardAsSection | CardAsAnchor;

export function Card({
  children,
  variant = 'gradient',
  padding = 'md',
  radius = 'lg',
  hoverable = true,
  className = '',
  as: Component = 'div',
  ...props
}: CardProps) {
  const cardClassName = classNames(
    styles.card,
    styles[variant],
    styles[`padding${padding.charAt(0).toUpperCase() + padding.slice(1)}`],
    styles[`radius${radius.charAt(0).toUpperCase() + radius.slice(1)}`],
    { [styles.hoverable]: hoverable },
    className
  );

  return (
    <Component className={cardClassName} {...(props as object)}>
      {children}
    </Component>
  );
}
