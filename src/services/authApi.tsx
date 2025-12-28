interface LoginResponse {
    success: boolean;
    nextChallenge?: 'SignUp';
    user_id?: string;
    message?: string;
  }
  
export const loginUser = async (firebase_user_id: string): Promise<LoginResponse> => {
    try {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock response - in real implementation, this would be an actual API call
        // For demo purposes, we'll return SignUp challenge for new users
        const isNewUser = Math.random() > 0.5; // Randomly determine if user is new
        
        if (isNewUser) {
        return {
            success: true,
            nextChallenge: 'SignUp',
            user_id: firebase_user_id,
            message: 'User needs to complete signup'
        };
        } else {
        return {
            success: true,
            user_id: firebase_user_id,
            message: 'Login successful'
        };
        }
    } catch (error) {
        return {
        success: false,
        message: 'Login failed'
        };
    }
};

const BASE_URL = "https://prinkoutfrontend-8u3b.onrender.com";

export const registerUser = async (mobile: string) => {
    console.log('Registering user with mobile:', mobile);
    const response = await fetch(`${BASE_URL}/api/v1/users/auth/register`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ mobile }),
    });
    const data = await response.json();
    console.log('Register response:', data);
    if (!response.ok) {
        throw new Error(data.message || 'Signup failed');
    }
    return data;
};

export const loginUserWithMobile = async (mobile: string) => {
    const response = await fetch(`${BASE_URL}/api/v1/users/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ mobile }),
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.message || 'Login failed');
    }
    return data;
};

export const verifyOtp = async (mobile: string, otp: string) => {
    const response = await fetch(`${BASE_URL}/api/v1/users/auth/verifyOTP`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ mobile, otp }),
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.message || 'OTP verification failed');
    }
    return data;
};

export const updateUserDetails = async (details: {
  mobile: string;
  address?: string;
  latitude?: string;
  longitude?: string;
  pincode?: string;
  userName: string;
}) => {
  const response = await fetch(`https://prinkoutfrontend-8u3b.onrender.com/api/v1/users/update-user-details`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(details),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Update user details failed');
  }
  return data;
};