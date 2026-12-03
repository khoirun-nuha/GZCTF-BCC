import { Stack } from '@mantine/core'
import { showNotification } from '@mantine/notifications'
import * as signalR from '@microsoft/signalr'
import { FC, useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router'
import { ScoreboardTable } from '@Components/ScoreboardTable'
import { TeamRank } from '@Components/TeamRank'
import { WithGameTab } from '@Components/WithGameTab'
import { WithNavBar } from '@Components/WithNavbar'
import { ScoreTimeLine } from '@Components/charts/ScoreTimeLine'
import { MobileScoreboardTable } from '@Components/mobile/ScoreboardTable'
import { playFirstBlood } from '@Utils/Sound'
import { useIsMobile } from '@Utils/ThemeOverride'
import { useGameScoreboard, useGameTeamInfo } from '@Hooks/useGame'
import { useUserRole } from '@Hooks/useUser'
import { GameNotice, NoticeType, Role } from '@Api'

const Scoreboard: FC = () => {
  const { id } = useParams()
  const numId = parseInt(id ?? '-1')
  const { teamInfo, error } = useGameTeamInfo(numId)
  const { mutate: mutateScoreboard } = useGameScoreboard(numId)
  const { role } = useUserRole()

  const isAdminRef = useRef(false)
  const teamNameRef = useRef('')
  const mutateRef = useRef(mutateScoreboard)
  isAdminRef.current = role === Role.Admin || role === Role.Monitor
  teamNameRef.current = teamInfo?.rank?.name ?? ''
  mutateRef.current = mutateScoreboard

  useEffect(() => {
    if (!numId || numId <= 0) return

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`/hub/user?game=${numId}`)
      .withHubProtocol(new signalR.JsonHubProtocol())
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.None)
      .build()

    connection.serverTimeoutInMilliseconds = 60 * 1000 * 60 * 2

    connection.on('ReceivedGameNotice', (message: GameNotice) => {
      if (message.type === NoticeType.FirstBlood) {
        const teamName = message.values.at(0) ?? ''
        const chalName = message.values.at(1) ?? ''
        showNotification({
          color: 'red',
          title: '🩸 FIRST BLOOD!',
          message: chalName ? `First Blood (${teamName}) — ${chalName}` : `First Blood (${teamName})`,
          autoClose: 8000,
        })
        const myTeam = teamNameRef.current
        const isMyTeam = !!myTeam && myTeam.toLowerCase() === teamName.toLowerCase()
        if (isAdminRef.current || isMyTeam) {
          playFirstBlood(chalName)
        }
        mutateRef.current()
      } else if (message.type === NoticeType.SecondBlood || message.type === NoticeType.ThirdBlood) {
        mutateRef.current()
      }
    })

    connection.start().catch(() => {})

    return () => {
      connection.stop().catch(() => {})
    }
  }, [numId])

  const [divisionId, setDivisionId] = useState<number | null>(null)
  const isMobile = useIsMobile(1080)
  const isVertical = useIsMobile()

  return (
    <WithNavBar width="90%" minWidth={0}>
      {isMobile ? (
        <Stack pt="md">
          {teamInfo && !error && <TeamRank />}
          {isVertical ? (
            <MobileScoreboardTable divisionId={divisionId} setDivisionId={setDivisionId} />
          ) : (
            <ScoreboardTable divisionId={divisionId} setDivisionId={setDivisionId} />
          )}
        </Stack>
      ) : (
        <WithGameTab>
          <Stack pb="2rem">
            <ScoreTimeLine divisionId={divisionId} />
            <ScoreboardTable divisionId={divisionId} setDivisionId={setDivisionId} />
          </Stack>
        </WithGameTab>
      )}
    </WithNavBar>
  )
}

export default Scoreboard
