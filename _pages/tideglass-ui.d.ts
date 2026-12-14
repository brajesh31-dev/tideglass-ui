export declare function bound(value: unknown,min?:number,max?:number,fallback?:number):number;
export declare class TideCurrent extends HTMLElement { checked:boolean; }
export declare class TideDepth extends HTMLElement { readonly max:number;value:number; }
export declare class TidePing extends HTMLElement {}
export declare class TideTrench extends HTMLElement { open:boolean; }
export declare class TideProgress extends HTMLElement { readonly max:number;value:number; }
export declare class TideBuoys extends HTMLElement { value:'shelf'|'slope'|'basin'; }
export declare const components:Readonly<{'tide-current':typeof TideCurrent;'tide-depth':typeof TideDepth;'tide-ping':typeof TidePing;'tide-trench':typeof TideTrench;'tide-progress':typeof TideProgress;'tide-buoys':typeof TideBuoys}>;
export declare function registerTideglass(registry?:CustomElementRegistry):void;
declare global { interface HTMLElementTagNameMap {'tide-current':TideCurrent;'tide-depth':TideDepth;'tide-ping':TidePing;'tide-trench':TideTrench;'tide-progress':TideProgress;'tide-buoys':TideBuoys;} }
