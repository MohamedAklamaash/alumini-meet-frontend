import { HttpMethod } from "./apis.enum";

export interface ApiConfig {
    method: HttpMethod;
    url: string;
    auth?: boolean;
    body?: any;
    params?: Record<string, any>;
}

export enum Gender {
    Male = "Male",
    Female = "Female",
    PreferNotToSay = "PreferNotToSay",
}

// Request DTO for Signup
export interface SignupRequest {
    email: string;
    password: string;
    name: string;
}


// Response DTO for Signup
export interface SignupResponse {
    message: string;
    profile: {
        id: string;
        userId: string;
        createdAt: string;
        updatedAt: string;
        name: string;
        email: string;
        gender: string;
        rollNumber: string;
        phoneNumber: string;
        designation: string;
        graduationYear: number;
        address: string;
        course: string;
    };
    isProfileCompleted: boolean;
}


// Course Enum
export enum Course {
    SOFTWARE_SYSTEMS = "SOFTWARESYSTEMS",
    CYBER_SECURITY = "CYBERSECURITY",
    DATA_SCIENCE = "DATASCIENCE",
    THEORETICAL_COMPUTER_SCIENCE = "THEORETICALCOMPUTERSCIENCE",
    APPLIED_MATHEMATICS = "APPLIEDMATHEMATICS",
}


export interface VerifyOtpRequest {
    email: string;
    otp: string;
}


export interface VerifyOtpResponse {
    message?: string;
    access_token?: string;
}


export interface SignInRequest {
    email: string;
    password: string;
}

export interface SignInResponse {
    message: string;
    access_token: string;
    isProfileCompleted?: boolean;
}


// Enum for Food Preference
export enum FoodPreference {
    VEG = "Veg",
    NON_VEG = "NonVeg",
}

// Interface for Profile Update Request
export interface ProfileUpdateRequest {
    foodPreference: FoodPreference;
    addr: string;
    course: Course;
    designation: string;
    gender: string;
    gradyear: number;
    rollno?: string;
    phonenumber: string;
}

// Interface for Profile Update Response
export interface ProfileUpdateResponse {
    message: string;
    isProfileComplete: boolean;
}

export interface Event {
    id: string;
    createdAt: string;
    updatedAt: string;
    eventName: string;
    about: string;
    askSongPreference?: boolean;
}

export type GetAllEventsResponse = Event[];


export interface RegisterEventResponse {
    id: string;
    createdAt: string;
    updatedAt: string;
    eventId: string;
    userId: string;
}


export interface JoinedActivity {
    id: string;
    createdAt: string;
    updatedAt: string;
    eventId: string;
    userId: string;
    songPreference?: string | null;
    event: {
        id: string;
        createdAt: string;
        updatedAt: string;
        eventName: string;
        about: string;
        askSongPreference?: boolean;
    };
}


export interface SingingRequest {
    event: string;
    songDetails: string;
    topic?: string | null;
    needKaroke: boolean;
}

export interface SingingResponse {
    id: string;
    createdAt: string;
    updatedAt: string;
    event: string;
    songDetails: string;
    topic: string | null;
    needKaroke: boolean;
    userId: string;
}


export interface GetUserActivitiesResponse {
    joinedActivities: JoinedActivity[];
    addedActivities: SingingResponse[];
}

export interface SingingRequest {
    event: string;
    songDetails: string;
    topic?: string | null;
    needKaroke: boolean;
}


export interface UserProfileResponse {
    user: {
        sub: string;
        email: string;
        name: string;
        rollno: string;
        role: string;
        iat: number;
        exp: number;
        isProfileCompleted: boolean;
    };
}


export interface FoodPreferenceCountResponse {
    vegFoodCount: number;
    nonvegFoodCount: number;
}

export interface GenderCountResponse {
    maleCount: number;
    femaleCount: number;
    prefNotCount: number;
}

export interface GradYearCountResponse {
    gradYearCount: {
        _count: {
            graduationYear: number;
        };
        graduationYear: number | null;
    }[];
}

export interface AllUsersResponse {
    id: string;
    email: string;
    createdAt: string;
    isCompleted: boolean;
    foodPreference: FoodPreference | null;
    profile: {
        name: string;
        gender: string | null;
        rollNumber: string | null;
        phoneNumber: string | null;
        designation: string | null;
        graduationYear: number | null;
        address: string | null;
        course: Course | null;
    } | null;
}

export interface CreateEventRequest {
    eventName: string
    about: string
}

export interface UpdateEventRequest {
    eventName: string
    about: string
}
