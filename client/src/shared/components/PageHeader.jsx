// Page title, optional subtitle and optional action buttons on the right.
const PageHeader = ({ title, subtitle, children }) => (
  <div className="flex flex-col gap-3 lg:flex-row lg:justify-between lg:items-center">
    <div>
      <h1 className="text-2xl font-semibold">{title}</h1>
      {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
    </div>
    {children && <div className="flex flex-wrap gap-2">{children}</div>}
  </div>
);

export default PageHeader;
