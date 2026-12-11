package com.jobpulse.application.service;

import com.jobpulse.domain.entity.*;
import com.jobpulse.domain.repository.*;
import com.jobpulse.infrastructure.adapter.PublicJobFeedService;
import com.jobpulse.infrastructure.client.MockJobBoardClient;
import org.junit.jupiter.api.Test;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.SimpleTransactionStatus;
import org.springframework.test.util.ReflectionTestUtils;
import java.util.*;
import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;

class JobIngestionServiceTest {
    @Test void deduplicatesWithinProviderAndArchivesOnlyAfterCompleteSuccessfulRefresh() {
        var jobs=mock(JobRepository.class);var sources=mock(JobSourceRepository.class);var feeds=mock(PublicJobFeedService.class);
        var manager=mock(PlatformTransactionManager.class);when(manager.getTransaction(any())).thenAnswer(call->new SimpleTransactionStatus());
        var service=new JobIngestionService(mock(MockJobBoardClient.class),jobs,sources,feeds,manager);
        ReflectionTestUtils.setField(service,"minimumRefreshMs",0L);
        var source=JobSource.builder().id(1L).name("GREENHOUSE:example").isEnabled(true).build();
        when(sources.findByName(source.getName())).thenReturn(Optional.of(source));
        var existing=Job.builder().id(1L).source(source).sourceJobId("example-1").title("Old title").isArchived(false).build();
        when(jobs.findBySource_NameAndSourceJobId(source.getName(),"example-1")).thenReturn(Optional.of(existing));
        var external=new MockJobBoardClient.ExternalJob();external.source=source.getName();external.externalId="example-1";external.title="SDET";external.company="Example";external.description="Java";external.url="https://example.com/jobs/1";
        when(feeds.fetchReport()).thenReturn(new PublicJobFeedService.FeedBatch(List.of(external),Set.of(source.getName()),Map.of()));
        assertEquals(1,service.ingestJobs().saved());assertEquals("SDET",existing.getTitle());assertNotNull(existing.getLastSeenAt());
        verify(jobs).findBySource_NameAndSourceJobId(source.getName(),"example-1");
        when(jobs.findBySource_NameAndIsArchivedFalse(source.getName())).thenReturn(List.of(existing));
        when(feeds.fetchReport()).thenReturn(new PublicJobFeedService.FeedBatch(List.of(),Set.of(),Map.of(source.getName(),"Unavailable")));
        assertEquals(0,service.ingestJobs().archived());assertFalse(existing.getIsArchived());
        when(feeds.fetchReport()).thenReturn(new PublicJobFeedService.FeedBatch(List.of(),Set.of(source.getName()),Map.of()));
        assertEquals(1,service.ingestJobs().archived());assertTrue(existing.getIsArchived());
    }
    @Test void mockIngestionIsOptInAndRetainsMockProvenance() {
        var jobs=mock(JobRepository.class);var sources=mock(JobSourceRepository.class);
        var feeds=mock(PublicJobFeedService.class);var mockBoard=mock(MockJobBoardClient.class);
        var manager=mock(PlatformTransactionManager.class);when(manager.getTransaction(any())).thenAnswer(call->new SimpleTransactionStatus());
        var service=new JobIngestionService(mockBoard,jobs,sources,feeds,manager);
        ReflectionTestUtils.setField(service,"minimumRefreshMs",0L);
        when(feeds.fetchReport()).thenReturn(new PublicJobFeedService.FeedBatch(List.of(),Set.of(),Map.of()));
        assertEquals(0,service.ingestJobs().fetched());
        verifyNoInteractions(mockBoard);
        var source=JobSource.builder().id(1L).name("MOCK").isEnabled(true).build();
        var external=new MockJobBoardClient.ExternalJob();external.source="MOCK";external.externalId="mock-1";external.title="SDET";external.company="Fixture";
        when(mockBoard.fetchJobs()).thenReturn(List.of(external));
        when(sources.findByName("MOCK")).thenReturn(Optional.of(source));
        ReflectionTestUtils.setField(service,"includeMock",true);
        var result=service.ingestJobs();
        assertEquals(1,result.fetched());assertEquals(1,result.saved());
        verify(jobs).saveAndFlush(argThat(job -> "MOCK".equals(job.getSource().getName()) && "mock-1".equals(job.getSourceJobId())));
        assertTrue(result.checkedSources().isEmpty());
    }
    @Test void actualMockClientUsesStableDistinctIdsAndCannotSubmit() {
        var client=new MockJobBoardClient();
        var first=client.fetchJobs();
        var second=client.fetchJobs();
        assertFalse(first.isEmpty());
        assertEquals(first.stream().map(j->j.externalId).toList(),second.stream().map(j->j.externalId).toList());
        assertEquals(first.size(),first.stream().map(j->j.externalId).distinct().count());
        assertTrue(first.stream().allMatch(j->"MOCK".equals(j.source)));
        assertThrows(UnsupportedOperationException.class,()->client.apply(new Job(),new Resume()));
    }
}
