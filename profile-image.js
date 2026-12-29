import { Binary } from 'mongodb';

export const MAX_PROFILE_IMAGE_BYTES = 16 * 1024;

const IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/gif',
  'image/webp',
]);

export class ProfileImageError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ProfileImageError';
  }
}

function normalizeContentType(contentType) {
  const normalized = contentType?.toLowerCase().split(';')[0].trim();
  return normalized === 'image/jpg' ? 'image/jpeg' : normalized;
}

function isSupportedImage(buffer, contentType) {
  if (contentType === 'image/png') {
    return buffer.length >= 8 &&
      buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  }

  if (contentType === 'image/jpeg') {
    return buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff;
  }

  if (contentType === 'image/gif') {
    return buffer.length >= 6 &&
      (buffer.subarray(0, 6).toString('ascii') === 'GIF87a' ||
        buffer.subarray(0, 6).toString('ascii') === 'GIF89a');
  }

  if (contentType === 'image/webp') {
    return buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP';
  }

  return false;
}

function decodeBase64(base64) {
  if (!base64 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(base64)) {
    throw new ProfileImageError('profileImage must contain valid base64 data');
  }

  return Buffer.from(base64, 'base64');
}

export function createProfileImageBinary(value, suppliedContentType) {
  if (typeof value !== 'string') {
    throw new ProfileImageError('profileImage must be a base64 string');
  }

  const dataUrlMatch = value.match(/^data:(image\/[^;]+);base64,(.+)$/i);
  let contentType;
  let base64;

  if (dataUrlMatch) {
    contentType = normalizeContentType(dataUrlMatch[1]);
    base64 = dataUrlMatch[2];

    if (suppliedContentType && normalizeContentType(suppliedContentType) !== contentType) {
      throw new ProfileImageError('profileImageContentType does not match the data URL');
    }
  } else {
    contentType = normalizeContentType(suppliedContentType);
    base64 = value;
  }

  if (!contentType || !IMAGE_TYPES.has(contentType)) {
    throw new ProfileImageError('profileImageContentType must be image/png, image/jpeg, image/gif, or image/webp');
  }

  const buffer = decodeBase64(base64);

  if (buffer.length >= MAX_PROFILE_IMAGE_BYTES) {
    throw new ProfileImageError('profileImage must be smaller than 16KB');
  }

  if (!isSupportedImage(buffer, contentType)) {
    throw new ProfileImageError('profileImage content does not match its declared image type');
  }

  return {
    binary: new Binary(buffer, Binary.SUBTYPE_DEFAULT),
    contentType,
  };
}

export function serializeProfileImage(user) {
  const serialized = { ...user };

  if (user.profileImage instanceof Binary) {
    const contentType = normalizeContentType(user.profileImageContentType) ?? 'application/octet-stream';
    serialized.profileImage =
      `data:${contentType};base64,${user.profileImage.toString('base64')}`;
  }

  return serialized;
}
