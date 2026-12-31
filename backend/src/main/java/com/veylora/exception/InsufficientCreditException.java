package com.veylora.exception;

import org.springframework.http.HttpStatus;

public class InsufficientCreditException extends ApiException {
    public InsufficientCreditException(String message) {
        super(HttpStatus.UNPROCESSABLE_ENTITY, "INSUFFICIENT_CREDIT", message);
    }
}
