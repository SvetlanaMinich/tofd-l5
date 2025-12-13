import { PublicKey } from '@solana/web3.js';
import * as yup from 'yup';

export const isValidSolanaAddress = (address: string): boolean => {
  try {
    new PublicKey(address);
    return true;
  } catch {
    return false;
  }
};

export const createDealSchema = yup.object().shape({
  title: yup.string().required('Title is required').min(3, 'Title must be at least 3 characters'),
  description: yup.string(),
  freelancerWallet: yup
    .string()
    .required('Freelancer wallet is required')
    .test('is-valid-address', 'Invalid Solana address', (value) => {
      return value ? isValidSolanaAddress(value) : false;
    }),
  arbiterWallet: yup
    .string()
    .required('Arbiter wallet is required')
    .test('is-valid-address', 'Invalid Solana address', (value) => {
      return value ? isValidSolanaAddress(value) : false;
    }),
  amount: yup
    .number()
    .required('Amount is required')
    .positive('Amount must be positive')
    .min(0.001, 'Amount must be at least 0.001 SOL'),
  fee: yup
    .number()
    .required('Fee is required')
    .min(0, 'Fee must be between 0 and 100%')
    .max(100, 'Fee must be between 0 and 100%'),
  deadline: yup
    .date()
    .required('Deadline is required')
    .min(new Date(), 'Deadline must be in the future'),
});

export const loginSchema = yup.object().shape({
  walletAddress: yup
    .string()
    .required('Wallet address is required')
    .test('is-valid-address', 'Invalid Solana address', (value) => {
      return value ? isValidSolanaAddress(value) : false;
    }),
});

export const registerSchema = yup.object().shape({
  name: yup.string().max(100, 'Name must be less than 100 characters'),
  email: yup.string().email('Invalid email address').max(120, 'Email must be less than 120 characters'),
});

export const openDisputeSchema = yup.object().shape({
  reason: yup.string().required('Reason is required').min(3, 'Reason must be at least 3 characters'),
});

export const resolveDisputeSchema = yup.object().shape({
  fundsToClient: yup
    .number()
    .required('Funds to client is required')
    .min(0, 'Funds must be non-negative'),
  fundsToFreelancer: yup
    .number()
    .required('Funds to freelancer is required')
    .min(0, 'Funds must be non-negative'),
});

