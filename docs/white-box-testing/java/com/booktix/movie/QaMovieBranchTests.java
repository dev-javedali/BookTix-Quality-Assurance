package com.booktix.movie;

import static com.booktix.movie.MovieDtos.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class QaMovieBranchTests {
    private final MovieRepository repository = mock(MovieRepository.class);
    private final MovieService service = new MovieService(repository, mock(MoviePosterService.class));

    private MovieWriteRequest request(String url, int duration) {
        return new MovieWriteRequest(" QA Film ", " QA description ", duration, " English ", " Drama ", url);
    }
    private MovieDetails movie(int duration, String status) {
        return new MovieDetails(7,"QA Film","QA description",duration,"English","Drama",null,status,false,null,null,0,0);
    }
    @Test void browseNormalizesNullBlankAndTrimmedFilters() {
        when(repository.findMovies("film",null,null,MovieSort.TITLE_ASC,false)).thenReturn(List.of(movie(90,"ACTIVE")));
        assertEquals(1,service.browse(" film "," ",null,null).size());
        verify(repository).findMovies("film",null,null,MovieSort.TITLE_ASC,false);
    }
    @Test void managedSearchIncludesInactiveAndNormalizesSort() {
        when(repository.findMovies(null,"Drama","English",MovieSort.DURATION_DESC,true)).thenReturn(List.of(movie(90,"INACTIVE")));
        assertEquals("INACTIVE",service.manage(null," Drama "," English "," duration_desc ").get(0).status());
    }
    @Test void invalidSortRejectedBeforeRepositoryAccess() {
        assertThrows(InvalidMovieException.class, () -> service.browse(null,null,null,"unknown"));
        verifyNoInteractions(repository);
    }
    @Test void malformedNonHttpsAndUserInfoTrailerBranchesRejected() {
        for (String url : List.of("not a url", "http://example.test/video","https:///path","https://user@example.test/video"))
            assertThrows(InvalidMovieException.class, () -> service.create(request(url,90)),url);
        verifyNoInteractions(repository);
    }
    @Test void duplicateMovieRejectedBeforeInsert() {
        when(repository.existsActiveDuplicate("QA Film","English",90,0)).thenReturn(true);
        assertThrows(DuplicateMovieException.class, () -> service.create(request(null,90)));
        verify(repository,never()).create(any());
    }
    @Test void validHttpsAndBlankOptionalTrailerProceed() {
        when(repository.create(any())).thenReturn(7L);
        when(repository.findMovie(7,true)).thenReturn(Optional.of(movie(90,"ACTIVE")));
        assertEquals(7,service.create(request("https://example.test/video",90)).movieId());
        assertEquals(7,service.create(request(" ",90)).movieId());
        verify(repository,times(2)).create(any());
    }
    @Test void activeAndManagedMissingRecordsThrow() {
        when(repository.findMovie(7,false)).thenReturn(Optional.empty());
        when(repository.findMovie(7,true)).thenReturn(Optional.empty());
        assertThrows(MovieNotFoundException.class, () -> service.getActiveMovie(7));
        assertThrows(MovieNotFoundException.class, () -> service.getManagedMovie(7));
    }
    @Test void scheduledMovieDurationChangeBlockedBeforeWrite() {
        when(repository.findMovie(7,true)).thenReturn(Optional.of(movie(90,"ACTIVE")));
        when(repository.hasScheduledScreenings(7)).thenReturn(true);
        assertThrows(InvalidMovieException.class, () -> service.update(7,request(null,95)));
        verify(repository,never()).update(anyLong(),any());
    }
    @Test void deactivationOfScheduledMovieBlockedAndReactivationAllowed() {
        when(repository.findMovie(7,true)).thenReturn(Optional.of(movie(90,"ACTIVE")));
        when(repository.hasScheduledScreenings(7)).thenReturn(true);
        assertThrows(MovieHasScheduledScreeningsException.class, () -> service.setStatus(7,MovieStatus.INACTIVE));
        service.setStatus(7,MovieStatus.ACTIVE);
        verify(repository).updateStatus(7,"ACTIVE");
        verify(repository,never()).updateStatus(7,"INACTIVE");
    }
}
