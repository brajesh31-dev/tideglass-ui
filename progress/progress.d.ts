export declare class TideProgress extends HTMLElement{value:number; readonly max:number;}
export declare function registerTideProgress(registry?:CustomElementRegistry):void;
declare global{interface HTMLElementTagNameMap{'tide-progress':TideProgress;}}
