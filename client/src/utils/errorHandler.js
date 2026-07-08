/**
 * Error Masking Utility
 * Converts technical error messages into user-friendly notifications
 */

export const maskError = (error) => {
  const errorMessage = error?.response?.data?.message || error?.message || error?.toString() || '';
  const lowerMessage = errorMessage.toLowerCase();

  // Account duplicate errors
  if (lowerMessage.includes('account with this email') ||
      lowerMessage.includes('email already exists') ||
      (lowerMessage.includes('already exists') && lowerMessage.includes('email'))) {
    return 'An account with this email already exists. Please use a different email address.';
  }

  // Booking duplicate/conflict errors
  if (lowerMessage.includes('duplicate') || 
      lowerMessage.includes('e11000') || 
      lowerMessage.includes('conflict') ||
      lowerMessage.includes('already booked')) {
    return 'This specific time slot has just been reserved. Please select another time.';
  }

  // Authentication/token errors
  if (lowerMessage.includes('jwt') || 
      lowerMessage.includes('expired') || 
      lowerMessage.includes('token') ||
      lowerMessage.includes('unauthorized') ||
      lowerMessage.includes('invalid token')) {
    return 'Your session has safely closed. Please quickly log back in.';
  }

  // Network errors
  if (lowerMessage.includes('network error') || 
      lowerMessage.includes('network') ||
      lowerMessage.includes('fetch') ||
      lowerMessage.includes('connection') ||
      lowerMessage.includes('econnrefused')) {
    return 'We are having trouble reaching the booking server. Please verify your internet connection.';
  }

  // Validation errors
  if (lowerMessage.includes('validation') || 
      lowerMessage.includes('required') ||
      lowerMessage.includes('invalid')) {
    return 'Please check your input and try again.';
  }

  // Not found errors
  if (lowerMessage.includes('not found') || 
      lowerMessage.includes('404')) {
    return 'The requested resource was not found.';
  }

  // Server errors
  if (lowerMessage.includes('500') || 
      lowerMessage.includes('internal server error') ||
      lowerMessage.includes('server error')) {
    return 'Something went wrong on our end. Please try again later.';
  }

  // Return original message if no match, or a generic fallback
  return errorMessage || 'An unexpected error occurred. Please try again.';
};

export const getErrorType = (error) => {
  const errorMessage = error?.response?.data?.message || error?.message || '';
  const lowerMessage = errorMessage.toLowerCase();

  if (lowerMessage.includes('duplicate') || lowerMessage.includes('e11000') || lowerMessage.includes('conflict')) {
    return 'conflict';
  }
  if (lowerMessage.includes('jwt') || lowerMessage.includes('expired') || lowerMessage.includes('token')) {
    return 'auth';
  }
  if (lowerMessage.includes('network') || lowerMessage.includes('connection')) {
    return 'network';
  }
  if (lowerMessage.includes('validation') || lowerMessage.includes('required')) {
    return 'validation';
  }
  return 'generic';
};
