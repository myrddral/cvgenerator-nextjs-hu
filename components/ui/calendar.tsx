"use client"

import * as React from "react"
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "@radix-ui/react-icons"
import { DayPicker, type ChevronProps } from "@daypicker/react"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

export type CalendarProps = React.ComponentProps<typeof DayPicker>

const navButtonClassName = cn(
  buttonVariants({ variant: "outline" }),
  "pointer-events-auto h-7 w-7 min-w-0 bg-transparent p-0 opacity-50 hover:opacity-100 aria-disabled:pointer-events-none aria-disabled:opacity-25"
)

const chevrons = {
  left: ChevronLeftIcon,
  right: ChevronRightIcon,
  up: ChevronDownIcon,
  down: ChevronDownIcon,
}

function Chevron({ orientation = "left" }: ChevronProps) {
  const Icon = chevrons[orientation]
  return <Icon className="h-4 w-4" />
}

function Calendar({ className, classNames, showOutsideDays = true, ...props }: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      classNames={{
        months: "relative flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
        month: "space-y-4",
        month_caption: "flex h-9 justify-center items-center",
        dropdowns: "flex space-x-1 text-sm font-medium",
        dropdown_root: "relative flex items-center [&>span]:hidden",
        caption_label: "text-sm font-medium",
        nav: "pointer-events-none absolute inset-x-0 top-0 z-10 flex h-9 items-center justify-between px-1",
        button_previous: navButtonClassName,
        button_next: navButtonClassName,
        month_grid: "w-full border-collapse space-y-1",
        weekdays: "flex",
        weekday: "text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]",
        week: "flex w-full mt-2",
        day: "relative p-0 text-center text-sm focus-within:z-20",
        day_button: cn(buttonVariants({ variant: "ghost" }), "h-8 w-9 min-w-0 p-0 font-normal"),
        selected:
          "[&>button]:bg-primary [&>button]:text-primary-foreground [&>button:hover]:bg-primary [&>button:hover]:text-primary-foreground",
        today:
          "[&:not([data-selected])>button]:bg-accent [&:not([data-selected])>button]:text-accent-foreground",
        outside: "text-muted-foreground opacity-50",
        disabled: "text-muted-foreground",
        range_start: "rounded-l-md bg-accent",
        range_middle: "bg-accent [&>button]:!bg-transparent [&>button]:!text-accent-foreground",
        range_end: "rounded-r-md bg-accent",
        hidden: "invisible",
        ...classNames,
      }}
      components={{ Chevron }}
      {...props}
    />
  )
}
Calendar.displayName = "Calendar"

export { Calendar }
