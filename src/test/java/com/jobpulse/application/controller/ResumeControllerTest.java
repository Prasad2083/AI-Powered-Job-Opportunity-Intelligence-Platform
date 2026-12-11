package com.jobpulse.application.controller;

import com.jobpulse.domain.entity.Resume;
import com.jobpulse.domain.entity.User;
import com.jobpulse.domain.repository.ResumeRepository;
import com.jobpulse.domain.repository.UserRepository;
import com.jobpulse.application.service.ResumeService;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.mock.web.MockMultipartFile;
import java.nio.charset.StandardCharsets;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ResumeControllerTest {
    @Test void uploadAlwaysUsesAuthenticatedUserNotSuppliedId() throws Exception {
        ResumeService service=mock(ResumeService.class);
        ResumeRepository resumes=mock(ResumeRepository.class);
        UserRepository users=mock(UserRepository.class);
        User user=new User(); user.setId(42L);user.setUsername("alice");
        when(users.findByUsername("alice")).thenReturn(Optional.of(user));
        when(users.lockByUsername("alice")).thenReturn(Optional.of(user));
        Resume saved=new Resume();saved.setId(3L);saved.setUserId(42L);saved.setFileName("cv.txt");saved.setIsPrimary(true);
        var upload=new MockMultipartFile("file","cv.txt","text/plain","Java".getBytes(StandardCharsets.UTF_8));
        when(service.storeResume(upload,42L)).thenReturn(saved);
        var response=new ResumeController(service,resumes,users).upload(upload,new UsernamePasswordAuthenticationToken("alice",null));
        assertEquals(3L,response.getBody().get("id"));
        verify(service).storeResume(upload,42L);
    }
    @Test void cannotEditAnotherUsersResume() {
        ResumeService service=mock(ResumeService.class);
        ResumeRepository resumes=mock(ResumeRepository.class);
        UserRepository users=mock(UserRepository.class);
        User user=new User();user.setId(42L);
        when(users.findByUsername("alice")).thenReturn(Optional.of(user));
        when(users.lockByUsername("alice")).thenReturn(Optional.of(user));
        Resume other=new Resume();other.setId(9L);other.setUserId(99L);
        when(resumes.findById(9L)).thenReturn(Optional.of(other));
        var result=new ResumeController(service,resumes,users).updateText(9L,java.util.Map.of("text","stolen"),new UsernamePasswordAuthenticationToken("alice",null));
        assertEquals(HttpStatus.NOT_FOUND,result.getStatusCode());
        verify(resumes,never()).save(any());
    }
    @Test void textEditRejectsBinaryAndOversizedInputBeforePersistence() {
        var resumes=mock(ResumeRepository.class);
        var users=mock(UserRepository.class);
        var controller=new ResumeController(mock(ResumeService.class),resumes,users);
        var auth=new UsernamePasswordAuthenticationToken("alice",null);
        for (String invalid : java.util.List.of("Java" + (char)0, " ".repeat(100000)+"Java", "   ")) {
            assertEquals(HttpStatus.BAD_REQUEST,controller.updateText(3L,java.util.Map.of("text",invalid),auth).getStatusCode());
        }
        verifyNoInteractions(users,resumes);
    }

    @Test void textEditLocksOwnerBeforeReadingAndPreservesOriginal() {
        var resumes=mock(ResumeRepository.class);
        var users=mock(UserRepository.class);
        var user=new User();user.setId(42L);
        var original="Original".getBytes(StandardCharsets.UTF_8);
        var own=new Resume();own.setId(3L);own.setUserId(42L);own.setFileName("cv.txt");
        own.setOriginalFile(original);own.setIsPrimary(true);
        when(users.lockByUsername("alice")).thenReturn(Optional.of(user));
        when(resumes.findById(3L)).thenReturn(Optional.of(own));
        var response=new ResumeController(mock(ResumeService.class),resumes,users)
            .updateText(3L,java.util.Map.of("text","Updated Java"),new UsernamePasswordAuthenticationToken("alice",null));
        assertEquals(HttpStatus.OK,response.getStatusCode());
        assertEquals("Updated Java",own.getContentText());
        assertArrayEquals(original,own.getOriginalFile());
        assertTrue(own.getIsPrimary());
        var ordered=inOrder(users,resumes);
        ordered.verify(users).lockByUsername("alice");
        ordered.verify(resumes).findById(3L);
        ordered.verify(resumes).save(own);
    }
}
