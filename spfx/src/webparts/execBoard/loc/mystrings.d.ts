declare interface IExecBoardWebPartStrings {
  PropertyPaneDescription: string;
  DataGroupName: string;
  ModeFieldLabel: string;
  ModeDemo: string;
  ModeSharePoint: string;
  TasksListFieldLabel: string;
  MeetingsListFieldLabel: string;
  SiteUrlFieldLabel: string;
  SiteUrlFieldDescription: string;
  PollFieldLabel: string;
  AdvancedGroupName: string;
  CmdFlowFieldLabel: string;
  CmdFlowFieldDescription: string;
}

declare module 'ExecBoardWebPartStrings' {
  const strings: IExecBoardWebPartStrings;
  export = strings;
}
