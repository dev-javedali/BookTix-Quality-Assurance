package com.booktix.security;

import static org.junit.jupiter.api.Assertions.*;
import java.time.Instant;
import org.junit.jupiter.api.Test;

class QaTotpBranchTests {
    private static final String KEY = "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=";
    private static final String SECRET = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";
    private final TotpService service = new TotpService(KEY);

    @Test void rejectsNullEmptyAndNonNumericCodesBeforeDecoding() {
        for (String code : new String[]{null, "", "12345", "1234567", "abc123"})
            assertFalse(service.verify(null, code, Instant.ofEpochSecond(59)));
    }
    @Test void permitsAdjacentWindowsOnly() {
        assertTrue(service.verify(SECRET, "287082", Instant.ofEpochSecond(0)));
        assertTrue(service.verify(SECRET, "287082", Instant.ofEpochSecond(59)));
        assertTrue(service.verify(SECRET, "287082", Instant.ofEpochSecond(89)));
        assertFalse(service.verify(SECRET, "287082", Instant.ofEpochSecond(120)));
    }
    @Test void normalizesBase32WhitespaceCaseAndPadding() {
        assertTrue(service.verify("gez dgnbv gy3tqojq gezdgnbvgy3tqojq=", "287082", Instant.ofEpochSecond(59)));
    }
    @Test void rejectsInvalidOrInsufficientSecret() {
        assertThrows(IllegalArgumentException.class, () -> service.encrypt(null));
        assertThrows(IllegalArgumentException.class, () -> service.encrypt(" "));
        assertThrows(IllegalArgumentException.class, () -> service.encrypt("NOT-BASE32"));
        assertThrows(IllegalArgumentException.class, () -> service.encrypt("AAAA"));
    }
    @Test void rejectsInvalidEncryptionKeyEncodingAndLength() {
        assertThrows(IllegalStateException.class, () -> new TotpService("!").encrypt(SECRET));
        assertThrows(IllegalStateException.class, () -> new TotpService("AA==").encrypt(SECRET));
    }
    @Test void encryptedSecretUsesFreshNonceAndRoundTrips() {
        byte[] a = service.encrypt(SECRET);
        byte[] b = service.encrypt(SECRET);
        assertFalse(java.util.Arrays.equals(a,b));
        assertEquals(SECRET, service.decrypt(a));
        assertEquals(SECRET, service.decrypt(b));
    }
    @Test void rejectsTruncatedAndModifiedCiphertext() {
        assertThrows(IllegalArgumentException.class, () -> service.decrypt(null));
        assertThrows(IllegalArgumentException.class, () -> service.decrypt(new byte[28]));
        byte[] data = service.encrypt(SECRET);
        data[data.length-1] ^= 1;
        assertThrows(IllegalStateException.class, () -> service.decrypt(data));
    }
}
