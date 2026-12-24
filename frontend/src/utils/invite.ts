export const INVITE_CODE = "AURAVIP8821";
export const REFERRAL_URL = `https://auraluxereserve.com/invite/${INVITE_CODE}`;
export const SHARE_TITLE = "Aura Luxe Reserve Invite";
export const SHARE_TEXT = `Join me on Aura Luxe Reserve! Use my private invite code ${INVITE_CODE} for exclusive access: ${REFERRAL_URL}`;
export const WHATSAPP_URL = `https://wa.me/?text=${encodeURIComponent(SHARE_TEXT)}`;
export const SMS_URL = `sms:?&body=${encodeURIComponent(SHARE_TEXT)}`;
export const EMAIL_URL = `mailto:?subject=${encodeURIComponent("Exclusive invite to Aura Luxe Reserve")}&body=${encodeURIComponent(SHARE_TEXT)}`;
export const TELEGRAM_URL = `https://t.me/share/url?url=${encodeURIComponent(REFERRAL_URL)}&text=${encodeURIComponent(SHARE_TEXT)}`;

export async function copyToClipboard(text:string):Promise<boolean>{

    try{
        await navigator.clipboard.writeText(text);
        return true;
    }
    catch{
        const textArea=document.createElement("textarea");
        textArea.value=text;
        document.body.appendChild(textArea);
        textArea.select();
        const copied=document.execCommand("copy");
        document.body.removeChild(textArea);
        return copied;
    }
}