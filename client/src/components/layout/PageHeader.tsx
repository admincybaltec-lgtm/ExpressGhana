import { Link } from 'react-router-dom';
import { Fragment, type ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumb?: { label: string; href: string }[];
  action?: ReactNode;
}

export function PageHeader({ title, subtitle, breadcrumb, action }: PageHeaderProps) {
  return (
    <div className="mx-auto mb-8 max-w-7xl px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8">
      {breadcrumb && breadcrumb.length > 0 && (
        <div className="mb-5 flex items-center gap-2 text-xs text-gray-500">
          {breadcrumb.map((item, i) => (
            <Fragment key={item.label}>
              {i > 0 && <span className="text-gray-300">/</span>}
              <Link to={item.href} className="transition-colors hover:text-brand-700">
                {item.label}
              </Link>
            </Fragment>
          ))}
        </div>
      )}
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">{title}</h1>
          {subtitle && <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-600 sm:text-base">{subtitle}</p>}
        </div>
        {action && <div className="shrink-0 pb-1">{action}</div>}
      </div>
    </div>
  );
}
