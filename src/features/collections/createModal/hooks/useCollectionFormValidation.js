import { useState, useEffect, useRef } from 'react';
import { debounce } from 'throttle-debounce';

/**
 * useCollectionFormValidation
 *
 * Manages validation logic for collection form fields.
 * Handles name uniqueness verification (debounced), length checks,
 * and description validation.
 *
 * @param {string} name - Current name value
 * @param {string} description - Current description value
 * @param {Function} verifyCollectionName - API function to verify name availability
 * @param {number} [debounceMs=900] - Debounce delay in milliseconds for name verification
 * @param {number} [collectionId] - Optional collection ID (for edit context to exclude current collection from uniqueness check)
 * @param {string} [originalName] - Optional original name (for edit context to skip validation when name unchanged)
 * @returns {Object} Validation state and utilities
 */
export const useCollectionFormValidation = (
  name,
  description,
  verifyCollectionName,
  debounceMs = 900,
  collectionId,
  originalName,
) => {
  const [nameValidationState, setNameValidationState] = useState('initial');
  const [nameErrorMessage, setNameErrorMessage] = useState('');
  const [descriptionError, setDescriptionError] = useState('');
  const debouncedVerifyRef = useRef(null);
  const verifyFnRef = useRef(verifyCollectionName);
  const collectionIdRef = useRef(collectionId);

  useEffect(() => {
    verifyFnRef.current = verifyCollectionName;
  }, [verifyCollectionName]);

  useEffect(() => {
    collectionIdRef.current = collectionId;
  }, [collectionId]);

  useEffect(() => {
    debouncedVerifyRef.current = debounce(debounceMs, async (nameToVerify) => {
      try {
        const isAvailable = await verifyFnRef.current(
          nameToVerify,
          collectionIdRef.current,
        );
        if (isAvailable) {
          setNameValidationState('available');
          setNameErrorMessage('');
        } else {
          setNameValidationState('unavailable');
          setNameErrorMessage('A collection with this name already exists');
        }
      } catch (error) {
        setNameValidationState('unavailable');
        setNameErrorMessage('Failed to verify collection name');
      }
    });

    return () => {
      if (debouncedVerifyRef.current) {
        debouncedVerifyRef.current.cancel();
      }
    };
  }, [debounceMs]);

  useEffect(() => {
    if (!name) {
      setNameValidationState('initial');
      setNameErrorMessage('');
      return;
    }

    // Skip validation if name matches originalName (edit context with unchanged name)
    if (originalName && name.trim() === originalName.trim()) {
      setNameValidationState('unchanged');
      setNameErrorMessage('');
      return;
    }

    if (name.trim().length < 5) {
      setNameValidationState('warning');
      setNameErrorMessage('Collection name must be at least 5 characters');
      return;
    }

    if (name.length > 200) {
      setNameValidationState('unavailable');
      setNameErrorMessage('Collection name cannot exceed 200 characters');
      return;
    }

    setNameValidationState('checking');
    setNameErrorMessage('');
    if (debouncedVerifyRef.current) {
      debouncedVerifyRef.current(name.trim());
    }
  }, [name, originalName]);

  useEffect(() => {
    if (description.length > 5000) {
      setDescriptionError('Description cannot exceed 5000 characters');
    } else {
      setDescriptionError('');
    }
  }, [description]);

  const resetValidation = () => {
    setNameValidationState('initial');
    setNameErrorMessage('');
    setDescriptionError('');
  };

  const isValid =
    (nameValidationState === 'available' ||
      nameValidationState === 'unchanged') &&
    description.length <= 5000;

  return {
    nameValidationState,
    nameErrorMessage,
    descriptionError,
    isValid,
    resetValidation,
  };
};
