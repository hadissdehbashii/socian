import { api } from "./api";

export type Me = {
  id: string;
  email: string;
  username: string;
  displayName: string;
  bio: string;
  typeCode: string | null;
  typeSource: string;
  languages: string[];
  interests: string[];
  intentions: string[];
  favoriteElements: string[];
  privacy: {
    type: string;
    bio: string;
    interests: string;
    languages: string;
    intentions: string;
    city: string;
  } | null;
};

export type Person = {
  username: string;
  displayName: string;
  isDemo: boolean;
  isOwner: boolean;
  bio: string | null;
  typeCode: string | null;
  typeMeta: {
    name: string;
    western: string;
    nickname: string;
    quadra: string;
    leading: string;
    creative: string;
  } | null;
  languages: string[];
  interests: string[];
  intentions: string[];
  relationKind: string | null;
};

export async function fetchMe() {
  return api<Me>("/me");
}
