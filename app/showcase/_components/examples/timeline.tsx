"use client";

import { Variant } from "~/app/showcase/_components/section";

import {
  Timeline,
  TimelineConnector,
  TimelineContent,
  TimelineDescription,
  TimelineDot,
  TimelineHeader,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
} from "~/ui/timeline";

const projectItems = [
  {
    date: "January 15, 2025",
    dateTime: "2025-01-15",
    description: "Initial meeting to define scope.",
    id: "project-kickoff",
    title: "Project Kickoff",
  },
  {
    date: "February 1, 2025",
    dateTime: "2025-02-01",
    description: "Created wireframes and mockups.",
    id: "design-phase",
    title: "Design Phase",
  },
  {
    date: "March 1, 2025",
    dateTime: "2025-03-01",
    description: "Building core features.",
    id: "development",
    title: "Development",
  },
];

const quarterItems = [
  {
    date: "Jan - Mar",
    dateTime: "2025-01",
    description: "Research and planning",
    id: "q1",
    title: "Q1",
  },
  {
    date: "Apr - Jun",
    dateTime: "2025-04",
    description: "Development sprint",
    id: "q2",
    title: "Q2",
  },
  {
    date: "Jul - Sep",
    dateTime: "2025-07",
    description: "Beta launch",
    id: "q3",
    title: "Q3",
  },
];

export function TimelineSection() {
  return (
    <>
      <Variant title="Default (vertical)">
        <Timeline activeIndex={1}>
          {projectItems.map((item) => (
            <TimelineItem key={item.id}>
              <TimelineDot />
              <TimelineConnector />
              <TimelineContent>
                <TimelineHeader>
                  <TimelineTime dateTime={item.dateTime}>
                    {item.date}
                  </TimelineTime>
                  <TimelineTitle>{item.title}</TimelineTitle>
                </TimelineHeader>
                <TimelineDescription>{item.description}</TimelineDescription>
              </TimelineContent>
            </TimelineItem>
          ))}
        </Timeline>
      </Variant>

      <Variant title="Alternate (vertical)">
        <Timeline activeIndex={1} variant="alternate">
          {projectItems.map((item) => (
            <TimelineItem key={item.id}>
              <TimelineDot />
              <TimelineConnector />
              <TimelineContent>
                <TimelineHeader>
                  <TimelineTime dateTime={item.dateTime}>
                    {item.date}
                  </TimelineTime>
                  <TimelineTitle>{item.title}</TimelineTitle>
                </TimelineHeader>
                <TimelineDescription>{item.description}</TimelineDescription>
              </TimelineContent>
            </TimelineItem>
          ))}
        </Timeline>
      </Variant>

      <Variant title="Horizontal">
        <Timeline activeIndex={1} orientation="horizontal">
          {quarterItems.map((item) => (
            <TimelineItem key={item.id}>
              <TimelineDot />
              <TimelineConnector />
              <TimelineContent>
                <TimelineHeader>
                  <TimelineTitle>{item.title}</TimelineTitle>
                  <TimelineTime dateTime={item.dateTime}>
                    {item.date}
                  </TimelineTime>
                </TimelineHeader>
                <TimelineDescription>{item.description}</TimelineDescription>
              </TimelineContent>
            </TimelineItem>
          ))}
        </Timeline>
      </Variant>

      <Variant title="No active index (all pending)">
        <Timeline>
          {projectItems.map((item) => (
            <TimelineItem key={item.id}>
              <TimelineDot />
              <TimelineConnector />
              <TimelineContent>
                <TimelineHeader>
                  <TimelineTime dateTime={item.dateTime}>
                    {item.date}
                  </TimelineTime>
                  <TimelineTitle>{item.title}</TimelineTitle>
                </TimelineHeader>
                <TimelineDescription>{item.description}</TimelineDescription>
              </TimelineContent>
            </TimelineItem>
          ))}
        </Timeline>
      </Variant>

      <Variant title="All completed">
        <Timeline activeIndex={projectItems.length}>
          {projectItems.map((item) => (
            <TimelineItem key={item.id}>
              <TimelineDot />
              <TimelineConnector />
              <TimelineContent>
                <TimelineHeader>
                  <TimelineTime dateTime={item.dateTime}>
                    {item.date}
                  </TimelineTime>
                  <TimelineTitle>{item.title}</TimelineTitle>
                </TimelineHeader>
                <TimelineDescription>{item.description}</TimelineDescription>
              </TimelineContent>
            </TimelineItem>
          ))}
        </Timeline>
      </Variant>
    </>
  );
}
