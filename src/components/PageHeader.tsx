type PageHeaderProps = {
  pageTitleComponent: React.ReactNode;
  leftButtons?: React.ReactNode;
  rightButtons?: React.ReactNode;
};

export const PageHeader = ({
  pageTitleComponent,
  leftButtons,
  rightButtons,
}: PageHeaderProps) => {
  return (
    <header className="flex  w-full items-center justify-between rounded-md bg-gray-100 px-4 h-11">
      <div className="flex items-center gap-x-2">
        {leftButtons}
        {pageTitleComponent}
      </div>
      <div className="flex items-center gap-x-2">{rightButtons}</div>
    </header>
  );
};
