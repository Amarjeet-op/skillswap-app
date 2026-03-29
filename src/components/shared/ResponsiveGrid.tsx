import { cn } from "@/lib/utils";

interface ResponsiveGridProps extends React.HTMLAttributes<HTMLDivElement> {
  columns?: {
    xs?: 1 | 2 | 3 | 4 | 5 | 6;
    sm?: 1 | 2 | 3 | 4 | 5 | 6;
    md?: 1 | 2 | 3 | 4 | 5 | 6;
    lg?: 1 | 2 | 3 | 4 | 5 | 6;
    xl?: 1 | 2 | 3 | 4 | 5 | 6;
  };
}

const colsMap = {
  xs: { 1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3", 4: "grid-cols-4", 5: "grid-cols-5", 6: "grid-cols-6" },
  sm: { 1: "sm:grid-cols-1", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-4", 5: "sm:grid-cols-5", 6: "sm:grid-cols-6" },
  md: { 1: "md:grid-cols-1", 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-4", 5: "md:grid-cols-5", 6: "md:grid-cols-6" },
  lg: { 1: "lg:grid-cols-1", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4", 5: "lg:grid-cols-5", 6: "lg:grid-cols-6" },
  xl: { 1: "xl:grid-cols-1", 2: "xl:grid-cols-2", 3: "xl:grid-cols-3", 4: "xl:grid-cols-4", 5: "xl:grid-cols-5", 6: "xl:grid-cols-6" },
};

export function ResponsiveGrid({ className, columns, children, ...props }: ResponsiveGridProps) {
  const getGridClasses = () => {
    if (!columns) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";
    const classes = [];
    if (columns.xs) classes.push(colsMap.xs[columns.xs]);
    else classes.push(colsMap.xs[1]);
    
    if (columns.sm) classes.push(colsMap.sm[columns.sm]);
    if (columns.md) classes.push(colsMap.md[columns.md]);
    if (columns.lg) classes.push(colsMap.lg[columns.lg]);
    if (columns.xl) classes.push(colsMap.xl[columns.xl]);
    
    return classes.join(" ");
  };

  return (
    <div className={cn("grid gap-6", getGridClasses(), className)} {...props}>
      {children}
    </div>
  );
}
