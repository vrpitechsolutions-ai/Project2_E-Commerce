export type ReferralStatus = "Credited" | "Pending KYC" | "In Review" | "Declined/Expired";

export interface Referral{
    id:number;
    name:string;
    uid:string;
    date:string;
    status:ReferralStatus;
    reward:number;
}
