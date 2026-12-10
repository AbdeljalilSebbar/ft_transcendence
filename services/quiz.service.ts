import { prisma } from "@/lib/prisma";
import { NextRequest } from "next/server";

function isSameDay(date1: Date, date2: Date): boolean {
    return (
        date1.getFullYear() >= date2.getFullYear() &&
        date1.getMonth() >= date2.getMonth() &&
        date1.getDate() >= date2.getDate()
    );
}

export async function getApiKey(req : NextRequest) {
    const apikey = req.headers.get('api-key');
    if (!apikey)
        return null;
    const key = await prisma.apiKeys.findFirst({where : {RawKey : apikey}});
    let vr = false;
    if (key?.expired_date)
    {
        const today = new Date();
        const keydt : any  = key?.expired_date ;
        const expdt = new Date(keydt);
        vr = isSameDay(today , expdt);
        if (vr && key.ValidKey == 1)
        {
            await prisma.apiKeys.update({
                where : {id : key.id},
                data : {ValidKey : 0}
            });
        }
    }
    if (!key || key.ValidKey == 0 || vr)
        return null;
    return key;

}