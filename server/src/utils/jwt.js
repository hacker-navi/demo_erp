import jwt from 'jsonwebtoken';
import settings from '../config/settings.js';

export const create_access_token = (data, expiresDelta = null) => {
  const toEncode = { ...data };
  
  // Expiry time in seconds
  let expire;
  if (expiresDelta) {
    expire = Math.floor(Date.now() / 1000) + expiresDelta;
  } else {
    expire = Math.floor(Date.now() / 1000) + (settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60);
  }
  
  toEncode.exp = expire;
  toEncode.type = 'access';
  
  return jwt.sign(toEncode, settings.SECRET_KEY, { algorithm: settings.ALGORITHM });
};

export const create_refresh_token = (data) => {
  const toEncode = { ...data };
  const expire = Math.floor(Date.now() / 1000) + (settings.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60);
  
  toEncode.exp = expire;
  toEncode.type = 'refresh';
  
  return jwt.sign(toEncode, settings.SECRET_KEY, { algorithm: settings.ALGORITHM });
};

export const verify_token = (token, tokenType = 'access') => {
  try {
    const payload = jwt.verify(token, settings.SECRET_KEY, { algorithms: [settings.ALGORITHM] });
    
    if (payload.type !== tokenType) {
      console.warn(`Token type mismatch: expected ${tokenType}, got ${payload.type}`);
      return null;
    }
    
    return payload;
  } catch (error) {
    console.warn(`JWT verification failed: ${error.message}`);
    return null;
  }
};

export const decode_token_no_verify = (token) => {
  try {
    return jwt.decode(token);
  } catch (error) {
    return null;
  }
};
