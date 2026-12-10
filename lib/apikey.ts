import { createHash, randomBytes } from "crypto"

export default function  GetKey (userId : string)
{
    const key = userId.slice(0, userId.length / 2) + randomBytes(32).toString('hex') + userId.slice(userId.length / 2);
    const hashkey = createHash('sha256').update(key).digest('hex');
    const prefix = key.slice(0 , userId.length + 12);
    return {key , prefix , hashkey} ;
}